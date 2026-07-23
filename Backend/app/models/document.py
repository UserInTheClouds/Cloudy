# pyrefly: ignore [missing-import]
from pydantic import BaseModel
from typing import List

class GenerateRequest(BaseModel):
    prompt: str
    reference_filenames: List[str]

class SummarizeRequest(BaseModel):
    filename: str

class SearchRequest(BaseModel):
    query: str
