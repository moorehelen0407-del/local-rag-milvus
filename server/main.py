from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List
import uvicorn
import shutil
import os
from models import *
import core

app = FastAPI(title="Local Knowledge Base RAG")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    try:
        core.init_milvus()
    except Exception as e:
        print(f"Failed to connect to Milvus: {e}")

@app.post("/upload", response_model=dict)
async def upload_document(
    file: UploadFile = File(...),
    chunk_size: int = Form(1024),
    separator: str = Form("\n")
):
    try:
        content = await file.read()
        try:
            text = content.decode('utf-8')
        except UnicodeDecodeError:
            # Fallback for some windows encodings or gb2312 if implied
            text = content.decode('latin-1') 
            
        chunks = core.text_splitter(text, chunk_size, separator)
        
        doc_chunks = []
        for c in chunks:
            doc_chunks.append({
                "text": c,
                "metadata": {"filename": file.filename}
            })
            
        count = core.insert_documents(doc_chunks)
        
        return {"filename": file.filename, "chunks_processed": len(chunks), "ids_inserted": count}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    # 1. Search relevant chunks
    results = core.search_documents(request.question, top_k=5)
    
    # 2. Generate Answer
    answer = core.chat_with_context(request.question, results)
    
    return ChatResponse(answer=answer, sources=results)

@app.get("/documents", response_model=List[SearchResult])
async def list_documents(limit: int = 100, offset: int = 0):
    try:
        res = core.get_all_embeddings(limit, offset)
        # Convert to SearchResult format
        output = []
        for item in res:
             output.append(SearchResult(
                 id=item['id'],
                 score=0.0, # No score for listing
                 text=item['text'],
                 metadata={"filename": item['file_name']}
             ))
        return output
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
