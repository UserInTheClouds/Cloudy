# pyrefly: ignore [missing-import]
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from app.models.chat import ChatRequest
from app.services.pdf_service import process_and_store_pdf
from app.services.chat_service import generate_chat_response
from app.utils.file_utils import save_upload_file_tmp, remove_file
from app.api.dependencies import get_current_user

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
