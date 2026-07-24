# pyrefly: ignore [missing-import]
from langchain_core.prompts import PromptTemplate
# pyrefly: ignore [missing-import]
from langchain_core.documents import Document
from app.database.vector_store import vector_store, llm
from app.database.session import SessionLocal
from app.database.models import GenerationHistory

def _get_chunks_by_filename(filename: str) -> list:
    """Retrieve all stored chunks for a specific document by filtering on metadata."""
    retriever = vector_store.as_retriever(
        search_kwargs={
            "k": 100,
            "filter": {"source": filename}
        }
    )
    import time
    docs = None
    for attempt in range(3):
        try:
            docs = retriever.invoke("document content overview summary")
            break
        except Exception as e:
            if attempt == 2:
                print(f"Error retrieving docs for {filename}: {str(e)}")
                return []
            time.sleep(2 ** attempt)
    return docs

def generate_summary(filename: str, user_id: str) -> dict:
    docs = _get_chunks_by_filename(filename)
    if not docs:
        return {"summary": "Document not found or has no content.", "sources_used": []}

    combined_text = "\n\n".join([doc.page_content for doc in docs])

    prompt = PromptTemplate.from_template(
        """Write a concise, well-structured summary of the following document content.
        Highlight the key points, objectives, and any important clauses or decisions.

        Document Content:
        {text}

        Summary:"""
    )

    chain = prompt | llm
    
    import time
    response = None
    for attempt in range(3):
        try:
            response = chain.invoke({"text": combined_text})
            break
        except Exception as e:
            if attempt == 2:
                print(f"Model error during summary: {str(e)}")
                return {"summary": "The AI model is currently unavailable due to high demand. Please try again later.", "sources_used": []}
            time.sleep(2 ** attempt)

    sources_used = [
        {"source": doc.metadata.get("source", filename), "page": doc.metadata.get("page", 0)}
        for doc in docs
    ]

    answer_text = response.content
    if isinstance(answer_text, list):
        answer_text = "".join(part.get("text", "") if isinstance(part, dict) else str(part) for part in answer_text)

    summary_str = str(answer_text)
    
    db = SessionLocal()
    try:
        gen = GenerationHistory(
            user_id=user_id,
            generation_type="Summary",
            input_context=filename,
            result_content=summary_str
        )
        db.add(gen)
        db.commit()
    finally:
        db.close()

    return {"summary": summary_str, "sources_used": sources_used}

def generate_document_from_references(prompt: str, reference_filenames: list, user_id: str) -> dict:
    all_context = []
    sources_used = []

    for filename in reference_filenames:
        retriever = vector_store.as_retriever(
            search_kwargs={
                "k": 5,
                "filter": {"source": filename}
            }
        )
        import time
        retrieved_docs = None
        for attempt in range(3):
            try:
                retrieved_docs = retriever.invoke(prompt)
                break
            except Exception as e:
                if attempt == 2:
                    retrieved_docs = []
                    print(f"Failed to retrieve for {filename}: {str(e)}")
                time.sleep(2 ** attempt)
                
        if retrieved_docs:
            for doc in retrieved_docs:
                source = doc.metadata.get("source", filename)
                all_context.append(f"[Source: {source}]\n{doc.page_content}")
                sources_used.append({"source": source, "page": doc.metadata.get("page", 0)})

    context_text = "\n\n---\n\n".join(all_context) if all_context else "No reference documents provided."

    generation_prompt = PromptTemplate.from_template(
        """You are an expert corporate document assistant. Generate a new, professional document based on the user's prompt.
        Use the following context from previously uploaded reference documents to inform and structure your draft.
        Ensure the output is well-formatted and ready to use.

        Reference Context:
        {context}

        User Prompt: {prompt}

        Generated Document:"""
    )

    chain = generation_prompt | llm
    
    import time
    response = None
    for attempt in range(3):
        try:
            response = chain.invoke({"context": context_text, "prompt": prompt})
            break
        except Exception as e:
            if attempt == 2:
                print(f"Model error during document generation: {str(e)}")
                return {"generated_document": "The AI model is currently unavailable due to high demand. Please try again later.", "sources_used": []}
            time.sleep(2 ** attempt)

    answer_text = response.content
    if isinstance(answer_text, list):
        answer_text = "".join(part.get("text", "") if isinstance(part, dict) else str(part) for part in answer_text)

    gen_str = str(answer_text)

    db = SessionLocal()
    try:
        gen = GenerationHistory(
            user_id=user_id,
            generation_type="Generation",
            input_context=prompt,
            result_content=gen_str
        )
        db.add(gen)
        db.commit()
    finally:
        db.close()

    return {"generated_document": gen_str, "sources_used": sources_used}

def search_clauses(query: str, user_id: str) -> list:
    import time
    docs_and_scores = []
    for attempt in range(3):
        try:
            docs_and_scores = vector_store.similarity_search_with_relevance_scores(query, k=6)
            break
        except Exception as e:
            if attempt == 2:
                print(f"Search clauses failed: {str(e)}")
                return []
            time.sleep(2 ** attempt)

    results = []
    for doc, score in docs_and_scores:
        results.append({
            "source": doc.metadata.get("source", "Unknown"),
            "page": doc.metadata.get("page", 0),
            "text": doc.page_content,
            "relevance_score": round(max(0.0, min(1.0, score)), 4)
        })

    db = SessionLocal()
    try:
        import json
        gen = GenerationHistory(
            user_id=user_id,
            generation_type="Search",
            input_context=query,
            result_content=json.dumps(results)
        )
        db.add(gen)
        db.commit()
    finally:
        db.close()

    return results

