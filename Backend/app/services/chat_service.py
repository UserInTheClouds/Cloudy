from typing import Dict, Any, List, Optional
from app.database.vector_store import vector_store, llm
from app.models.chat import ChatMessage

def _format_history(history: Optional[List[ChatMessage]]) -> str:
    if not history:
        return "None"

    lines = []
    for message in history:
        speaker = "User" if message.role == "user" else "Assistant"
        lines.append(f"{speaker}: {message.content}")
    return "\n".join(lines)

def generate_chat_response(query: str, history: Optional[List[ChatMessage]] = None) -> Dict[str, Any]:

    retriever = vector_store.as_retriever(search_kwargs={"k": 4})
    retrieved_docs = retriever.invoke(query)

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

    response = llm.invoke(prompt)
    
    return {
        "answer": response.content,
        "sources_used": [doc.metadata for doc in retrieved_docs]
    }
