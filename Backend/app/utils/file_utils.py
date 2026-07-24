import tempfile
import os
# pyrefly: ignore [missing-import]
from fastapi import UploadFile

MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024  # 10MB, matches the "Max 10MB" copy shown in the UI

async def save_upload_file_tmp(upload_file: UploadFile) -> str:
    """Saves a FastAPI UploadFile to a temporary file on disk and returns the path."""
    contents = await upload_file.read()
    if len(contents) > MAX_UPLOAD_SIZE_BYTES:
        raise ValueError(f"File exceeds the {MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)}MB size limit.")

    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
        tmp_file.write(contents)
        return tmp_file.name

def remove_file(path: str):
    """Removes a file from disk if it exists."""
    if os.path.exists(path):
        os.remove(path)
