from typing import Dict, Any, List, Optional
from app.database.vector_store import vector_store, llm
from app.models.chat import ChatMessage, ChatRequest
from app.database.session import SessionLocal
from app.database.models import Conversation, Message
from app.models.chat import ChatMessage

def _format_history(history: Optional[List[ChatMessage]]) -> str:
    if not history:
        return "None"

    lines = []
    for message in history:
        speaker = "User" if message.role == "user" else "Assistant"
        lines.append(f"{speaker}: {message.content}")
    return "\n".join(lines)

def generate_chat_response(request: ChatRequest, user_id: str) -> Dict[str, Any]:
    query = request.query
    history = request.history
    filter_filenames = request.filter_filenames

    db = SessionLocal()
    try:
        conv = None
        if request.conversation_id:
            conv = db.query(Conversation).filter(Conversation.id == request.conversation_id, Conversation.user_id == user_id).first()
        if not conv:
            conv = Conversation(user_id=user_id, title=query[:50] + ("..." if len(query) > 50 else ""))
            db.add(conv)
            db.commit()
            db.refresh(conv)

        user_msg = Message(conversation_id=conv.id, role="user", content=query)
        db.add(user_msg)
        db.commit()
    finally:
        db.close()

    search_kwargs = {"k": 4}
    if filter_filenames:
        search_kwargs["filter"] = {"source": {"$in": filter_filenames}}
    retriever = vector_store.as_retriever(search_kwargs=search_kwargs)
    
    import time
    retrieved_docs = None
    for attempt in range(3):
        try:
            retrieved_docs = retriever.invoke(query)
            break
        except Exception as e:
            if attempt == 2:
                print(f"Error retrieving documents after retries: {str(e)}")
                return {"answer": "We encountered an issue retrieving documents. Please try again.", "sources_used": []}
            time.sleep(2 ** attempt)

    if not retrieved_docs:
        return {
            "answer": "No documents provided for checking or for reference. Please upload documents or adjust your search filter.",
            "sources_used": []
        }

    context_text = "\n\n".join(
        [f"[Source: {doc.metadata['source']}, Page {doc.metadata['page']}]\n{doc.page_content}"
         for doc in retrieved_docs]
    )

    history_text = _format_history(history)

    prompt = f"""
    You are an expert corporate document assistant. Answer the user's question using ONLY the context provided below.
    If the answer is not contained in the context, explicitly state: "I cannot find this information in the uploaded documents."
    Always cite your sources using the metadata provided in the context blocks.
    Use the conversation history to resolve follow-up questions (e.g. "tell me more about that").

    Conversation History:
    {history_text}

    Context:
    {context_text}

    Question: {query}

    Answer:
    """

    for attempt in range(3):
        try:
            response = llm.invoke(prompt)
            break
        except Exception as e:
            if attempt == 2:
                print(f"Model error after retries: {str(e)}")
                return {"answer": "The AI model is currently unavailable due to high demand. Please try again later.", "sources_used": []}
            import time
            time.sleep(2 ** attempt)
            
    answer_text = response.content
    if isinstance(answer_text, list):
        answer_text = "".join(part.get("text", "") if isinstance(part, dict) else str(part) for part in answer_text)
    
    db = SessionLocal()
    try:
        ai_msg = Message(conversation_id=conv.id, role="assistant", content=str(answer_text))
        db.add(ai_msg)
        db.commit()
    finally:
        db.close()

    return {
        "answer": str(answer_text),
        "sources_used": [doc.metadata for doc in retrieved_docs],
        "conversation_id": conv.id
    }

async def stream_chat_response(request: ChatRequest, user_id: str):
    """SSE generator — yields sources, then LLM tokens, then done signal."""
    import json
    import asyncio
    
    query = request.query
    history = request.history
    filter_filenames = request.filter_filenames

    db = SessionLocal()
    conv_id = None
    try:
        conv = None
        if request.conversation_id:
            conv = db.query(Conversation).filter(Conversation.id == request.conversation_id, Conversation.user_id == user_id).first()
        if not conv:
            conv = Conversation(user_id=user_id, title=query[:50] + ("..." if len(query) > 50 else ""))
            db.add(conv)
            db.commit()
            db.refresh(conv)

        conv_id = conv.id
        user_msg = Message(conversation_id=conv.id, role="user", content=query)
        db.add(user_msg)
        db.commit()
    finally:
        db.close()

    yield f"data: {json.dumps({'type': 'conversation_id', 'data': conv_id})}\n\n"

    search_kwargs = {"k": 4}
    if filter_filenames:
        search_kwargs["filter"] = {"source": {"$in": filter_filenames}}
    retriever = vector_store.as_retriever(search_kwargs=search_kwargs)
    
    import asyncio
    retrieved_docs = None
    for attempt in range(3):
        try:
            retrieved_docs = retriever.invoke(query)
            break
        except Exception as e:
            if attempt == 2:
                print(f"Error retrieving documents in stream: {str(e)}")
                yield f"data: {json.dumps({'type': 'sources', 'data': []})}\n\n"
                yield f"data: {json.dumps({'type': 'done'})}\n\n"
                return
            await asyncio.sleep(2 ** attempt)

    if not retrieved_docs:
        yield f"data: {json.dumps({'type': 'sources', 'data': []})}\n\n"
        yield f"data: {json.dumps({'type': 'token', 'data': 'No documents provided for checking or for reference. Please upload documents or adjust your search filter.'})}\n\n"
        yield f"data: {json.dumps({'type': 'done'})}\n\n"
        return

    context_text = "\n\n".join(
        [f"[Source: {doc.metadata['source']}, Page {doc.metadata['page']}]\n{doc.page_content}"
         for doc in retrieved_docs]
    )

    history_text = _format_history(history)

    prompt = f"""
    You are an expert corporate document assistant. Answer the user's question using ONLY the context provided below.
    If the answer is not contained in the context, explicitly state: "I cannot find this information in the uploaded documents."
    Always cite your sources using the metadata provided in the context blocks.
    Use markdown formatting in your response for better readability (headers, bold, bullet points, tables where appropriate).
    Use the conversation history to resolve follow-up questions (e.g. "tell me more about that").

    Conversation History:
    {history_text}

    Context:
    {context_text}

    Question: {query}

    Answer:
    """

    sources = [doc.metadata for doc in retrieved_docs]
    yield f"data: {json.dumps({'type': 'sources', 'data': sources})}\n\n"

    full_answer = ""
    for attempt in range(3):
        try:
            async for chunk in llm.astream(prompt):
                if chunk.content:
                    text = chunk.content
                    if isinstance(text, list):
                        text = "".join(part.get("text", "") if isinstance(part, dict) else str(part) for part in text)
                    if text:
                        full_answer += str(text)
                        yield f"data: {json.dumps({'type': 'token', 'data': str(text)})}\n\n"
            break  
        except Exception as e:
            if attempt == 2:
                print(f"Model error in stream: {str(e)}")
                # Gracefully close the stream without injecting system messages into the user's chat
                yield f"data: {json.dumps({'type': 'done'})}\n\n"
                return
            else:
                await asyncio.sleep(2 ** attempt)

    if full_answer:
        db = SessionLocal()
        try:
            ai_msg = Message(conversation_id=conv_id, role="assistant", content=full_answer)
            db.add(ai_msg)
            db.commit()
        finally:
            db.close()

    yield f"data: {json.dumps({'type': 'done'})}\n\n"
