from pydantic import BaseModel
from typing import List, Optional

class DocChunk(BaseModel):
    text: str
    metadata: dict

class SearchRequest(BaseModel):
    query: str
    top_k: int = 5

class SearchResult(BaseModel):
    id: int | str
    score: float
    text: str
    metadata: dict

class ChatRequest(BaseModel):
    question: str
    history: List[dict] = [] # List of {"role": "user"|"assistant", "content": "..."}

class ChatResponse(BaseModel):
    answer: str
    sources: List[SearchResult]

class EmbeddingsListRequest(BaseModel):
    limit: int = 100
    offset: int = 0
