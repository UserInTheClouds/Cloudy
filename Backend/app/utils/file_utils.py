import tempfile
import os
# pyrefly: ignore [missing-import]
from fastapi import UploadFile

async def save_upload_file_tmp(upload_file: UploadFile) -> str:
    """Saves a FastAPI UploadFile to a temporary file on disk and returns the path."""
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp_file:
        tmp_file.write(await upload_file.read())
        return tmp_file.name

def remove_file(path: str):
    """Removes a file from disk if it exists."""
    if os.path.exists(path):
        os.remove(path)
