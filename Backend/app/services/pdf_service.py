# pyrefly: ignore [missing-import]
from langchain_community.document_loaders import PyPDFLoader, Docx2txtLoader
# pyrefly: ignore [missing-import]
from langchain_text_splitters import RecursiveCharacterTextSplitter
from app.database.vector_store import vector_store

def process_and_store_document(file_path: str, original_filename: str) -> int:

    if original_filename.lower().endswith(".docx"):
        loader = Docx2txtLoader(file_path)
    else:
        loader = PyPDFLoader(file_path)
        
    documents = loader.load()
    
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000, 
        chunk_overlap=200
    )
    chunks = text_splitter.split_documents(documents)
    
    for chunk in chunks:
        chunk.metadata = {"source": original_filename, "page": chunk.metadata.get("page", 0)}

    vector_store.add_documents(chunks)
    
    return len(chunks)
