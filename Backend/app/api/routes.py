# pyrefly: ignore [missing-import]
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.models.chat import ChatRequest
from app.models.document import GenerateRequest, SummarizeRequest, SearchRequest
from app.services.pdf_service import process_and_store_pdf
from app.services.chat_service import generate_chat_response
from app.services.document_service import generate_summary, generate_document_from_references, search_clauses
from app.utils.file_utils import save_upload_file_tmp, remove_file
from app.api.dependencies import get_current_user
from app.database.vector_store import vector_store
# pyrefly: ignore [missing-import]
from sqlalchemy import text

router = APIRouter()

@router.post("/upload")
async def upload_document(file: UploadFile = File(...), user_id: str = Depends(get_current_user)):
    """Accepts a PDF, chunks it, and stores the vectors in Postgres."""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDFs are supported.")
        
    tmp_path = None
    try:
        tmp_path = await save_upload_file_tmp(file)

        num_chunks = process_and_store_pdf(tmp_path, file.filename)
        
        return {"message": f"Successfully processed {num_chunks} chunks from {file.filename}."}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if tmp_path:
            remove_file(tmp_path)


@router.post("/chat")
async def ask_question(request: ChatRequest, user_id: str = Depends(get_current_user)):
    try:
        return generate_chat_response(request.query)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/documents")
async def get_documents(user_id: str = Depends(get_current_user)):
    """Returns a list of distinct filenames uploaded to the system."""
    try:
        # Assuming we just query the underlying sqlalchemy engine in pgvector
        with vector_store._make_sync_session() as session:
            # We can use raw SQL to fetch distinct sources from the jsonb metadata
            # Depending on how langchain_postgres stores metadata, it's in a column usually called 'cmetadata'
            result = session.execute(text("SELECT DISTINCT cmetadata->>'source' FROM langchain_pg_embedding WHERE cmetadata->>'source' IS NOT NULL;"))
            filenames = [row[0] for row in result]
            return {"documents": filenames}
    except Exception as e:
        # Fallback if raw query fails
        raise HTTPException(status_code=500, detail=f"Failed to fetch documents: {str(e)}")

@router.post("/summarize")
async def summarize_document(request: SummarizeRequest, user_id: str = Depends(get_current_user)):
    try:
        summary = generate_summary(request.filename)
        return {"summary": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate")
async def generate_document(request: GenerateRequest, user_id: str = Depends(get_current_user)):
    try:
        generated_doc = generate_document_from_references(request.prompt, request.reference_filenames)
        return {"generated_document": generated_doc}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/search")
async def search_document_clauses(request: SearchRequest, user_id: str = Depends(get_current_user)):
    try:
        results = search_clauses(request.query)
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
