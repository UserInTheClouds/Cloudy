# pyrefly: ignore [missing-import]
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
# pyrefly: ignore [missing-import]
from fastapi.responses import StreamingResponse
from app.models.chat import ChatRequest
from app.models.document import GenerateRequest, SummarizeRequest, SearchRequest
from app.services.pdf_service import process_and_store_document
from app.services.chat_service import generate_chat_response, stream_chat_response
from app.services.document_service import generate_summary, generate_document_from_references, search_clauses
from app.utils.file_utils import save_upload_file_tmp, remove_file
from app.api.dependencies import get_current_user
from app.database.vector_store import vector_store
# pyrefly: ignore [missing-import]
from sqlalchemy import text
from app.database.session import get_db
# pyrefly: ignore [missing-import]
from sqlalchemy.orm import Session
from app.database import models

router = APIRouter()

@router.post("/upload")
async def upload_document(file: UploadFile = File(...), user_id: str = Depends(get_current_user)):
    """Accepts a PDF or DOCX, chunks it, and stores the vectors in Postgres."""
    if not (file.filename.lower().endswith(".pdf") or file.filename.lower().endswith(".docx")):
        raise HTTPException(status_code=400, detail="Only PDFs and DOCX files are supported.")
        
    MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB
    contents = await file.read()
    if len(contents) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File exceeds 50MB limit.")
    await file.seek(0)
        
    tmp_path = None
    try:
        tmp_path = await save_upload_file_tmp(file)

        num_chunks = process_and_store_document(tmp_path, file.filename)

        return {"message": f"Successfully processed {num_chunks} chunks from {file.filename}."}

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if tmp_path:
            remove_file(tmp_path)


@router.post("/chat")
async def ask_question(request: ChatRequest, user_id: str = Depends(get_current_user)):
    try:
        return generate_chat_response(request, user_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/chat/stream")
async def stream_chat(request: ChatRequest, user_id: str = Depends(get_current_user)):
    return StreamingResponse(
        stream_chat_response(request, user_id),
        media_type="text/event-stream"
    )

@router.get("/documents")
async def get_documents(user_id: str = Depends(get_current_user)):
    """Returns a list of distinct filenames uploaded to the system."""
    try:
        with vector_store._make_sync_session() as session:
            result = session.execute(text("SELECT DISTINCT cmetadata->>'source' FROM langchain_pg_embedding WHERE cmetadata->>'source' IS NOT NULL;"))
            filenames = [row[0] for row in result]
            return {"documents": filenames}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch documents: {str(e)}")

@router.delete("/documents/{filename}")
async def delete_document(filename: str, user_id: str = Depends(get_current_user)):
    """Deletes all vector chunks for a given document filename."""
    try:
        with vector_store._make_sync_session() as session:
            session.execute(
                text("DELETE FROM langchain_pg_embedding WHERE cmetadata->>'source' = :filename"),
                {"filename": filename}
            )
            session.commit()
        return {"message": f"Deleted all chunks for {filename}"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete document: {str(e)}")

@router.post("/summarize")
async def summarize_document(request: SummarizeRequest, user_id: str = Depends(get_current_user)):
    try:
        return generate_summary(request.filename, user_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/generate")
async def generate_document(request: GenerateRequest, user_id: str = Depends(get_current_user)):
    try:
        return generate_document_from_references(request.prompt, request.reference_filenames, user_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/search")
async def search_document_clauses(request: SearchRequest, user_id: str = Depends(get_current_user)):
    try:
        results = search_clauses(request.query, user_id)
        return {"results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/history/chats")
async def get_chats(user_id: str = Depends(get_current_user), db: Session = Depends(get_db)):
    chats = db.query(models.Conversation).filter(models.Conversation.user_id == user_id).order_by(models.Conversation.created_at.desc()).all()
    return {"chats": [{"id": c.id, "title": c.title, "created_at": c.created_at} for c in chats]}

@router.get("/history/chats/{conversation_id}")
async def get_chat_messages(conversation_id: str, user_id: str = Depends(get_current_user), db: Session = Depends(get_db)):
    conv = db.query(models.Conversation).filter(models.Conversation.id == conversation_id, models.Conversation.user_id == user_id).first()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"id": conv.id, "title": conv.title, "messages": [{"role": m.role, "content": m.content, "created_at": m.created_at} for m in conv.messages]}

@router.get("/history/generations")
async def get_generations(user_id: str = Depends(get_current_user), db: Session = Depends(get_db)):
    gens = db.query(models.GenerationHistory).filter(models.GenerationHistory.user_id == user_id).order_by(models.GenerationHistory.created_at.desc()).all()
    return {"generations": [{"id": g.id, "type": g.generation_type, "input": g.input_context, "result": g.result_content, "created_at": g.created_at} for g in gens]}

