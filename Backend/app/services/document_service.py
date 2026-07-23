# pyrefly: ignore [missing-import]
from langchain_core.prompts import PromptTemplate
# pyrefly: ignore [missing-import]
from langchain_core.documents import Document
from app.database.vector_store import vector_store, llm

def _get_chunks_by_filename(filename: str) -> list:
    """Retrieve all stored chunks for a specific document by filtering on metadata."""
    retriever = vector_store.as_retriever(
        search_kwargs={
            "k": 100,
            "filter": {"source": filename}
        }
    )
    docs = retriever.invoke("document content overview summary")
    return docs

def generate_summary(filename: str) -> str:
    docs = _get_chunks_by_filename(filename)
    if not docs:
        return "Document not found or has no content."

    combined_text = "\n\n".join([doc.page_content for doc in docs])

    prompt = PromptTemplate.from_template(
        """Write a concise, well-structured summary of the following document content.
        Highlight the key points, objectives, and any important clauses or decisions.

        Document Content:
        {text}

        Summary:"""
    )

    chain = prompt | llm
    response = chain.invoke({"text": combined_text})
    return response.content

def generate_document_from_references(prompt: str, reference_filenames: list) -> str:
    all_context = []

    for filename in reference_filenames:
        retriever = vector_store.as_retriever(
            search_kwargs={
                "k": 5,
                "filter": {"source": filename}
            }
        )
        retrieved_docs = retriever.invoke(prompt)
        for doc in retrieved_docs:
            all_context.append(f"[Source: {doc.metadata.get('source', filename)}]\n{doc.page_content}")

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
    response = chain.invoke({"context": context_text, "prompt": prompt})
    return response.content

def search_clauses(query: str) -> list:
    retriever = vector_store.as_retriever(search_kwargs={"k": 6})
    retrieved_docs = retriever.invoke(query)

    results = []
    for doc in retrieved_docs:
        results.append({
            "source": doc.metadata.get("source", "Unknown"),
            "page": doc.metadata.get("page", 0),
            "text": doc.page_content
        })

    return results

