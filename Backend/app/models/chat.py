# pyrefly: ignore [missing-import]
from pydantic import BaseModel
from typing import List, Optional

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    query: str
    history: Optional[List[ChatMessage]] = None
    filter_filenames: Optional[List[str]] = None
    conversation_id: Optional[str] = None
