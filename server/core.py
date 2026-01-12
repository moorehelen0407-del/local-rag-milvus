import os
import ollama
from pymilvus import (
    connections,
    utility,
    FieldSchema,
    CollectionSchema,
    DataType,
    Collection,
    db
)
from typing import List, Dict, Any

# Configuration
MILVUS_HOST = "localhost"
MILVUS_PORT = "19530"
DB_NAME = "ragdemo" # User specified DB
COLLECTION_NAME = "knowledge_base" # We keep this collection name inside the DB
EMBEDDING_MODEL = "Qwen3-Embedding-0.6b-chloe:latest"
CHAT_MODEL = "gemma3:1b"

# Global collection reference
info_collection = None

def get_embedding(text: str) -> List[float]:
    try:
        response = ollama.embeddings(model=EMBEDDING_MODEL, prompt=text)
        return response["embedding"]
    except Exception as e:
        print(f"Error getting embedding from {EMBEDDING_MODEL}: {e}")
        raise e

def get_dimension():
    # Helper to determine dimension dynamically
    dummy = get_embedding("test")
    return len(dummy)

def init_milvus():
    global info_collection
    print(f"Connecting to Milvus at {MILVUS_HOST}:{MILVUS_PORT}...")
    
    # 1. Connect
    connections.connect("default", host=MILVUS_HOST, port=MILVUS_PORT)
    
    # 2. Switch Database
    # Check if database exists (if we have permission), or just try to use it
    try:
        if DB_NAME not in db.list_database():
            print(f"Database {DB_NAME} does not exist. Creating it...")
            db.create_database(DB_NAME)
        
        db.using_database(DB_NAME)
        print(f"Using database: {DB_NAME}")
    except Exception as e:
        print(f"Error switching/creating database {DB_NAME}: {e}")
        # Fallback to default if strict mode isn't required, but user asked for it.
        # We'll throw to alert user if it fails.
        raise e

    # 3. Access Collection
    if utility.has_collection(COLLECTION_NAME):
        info_collection = Collection(COLLECTION_NAME)
        info_collection.load()
        print(f"Collection {COLLECTION_NAME} loaded from {DB_NAME}.")
    else:
        # Define schema
        try:
             dim = get_dimension()
             print(f"Detected embedding dimension: {dim}")
        except Exception as e:
            print(f"Error getting dimension: {e}. Defaulting to 1536.")
            dim = 1536 

        fields = [
            FieldSchema(name="id", dtype=DataType.INT64, is_primary=True, auto_id=True),
            FieldSchema(name="text", dtype=DataType.VARCHAR, max_length=65535),
            FieldSchema(name="file_name", dtype=DataType.VARCHAR, max_length=512),
            FieldSchema(name="vector", dtype=DataType.FLOAT_VECTOR, dim=dim)
        ]
        schema = CollectionSchema(fields, "Knowledge Base Collection")
        info_collection = Collection(COLLECTION_NAME, schema)
        
        # Create index
        index_params = {
            "metric_type": "COSINE",
            "index_type": "IVF_FLAT",
            "params": {"nlist": 128},
        }
        info_collection.create_index(field_name="vector", index_params=index_params)
        info_collection.load()
        print(f"Collection {COLLECTION_NAME} created and loaded in {DB_NAME}.")

def insert_documents(chunks: List[Dict[str, Any]]):
    vectors = []
    texts = []
    filenames = []
    
    for chunk in chunks:
        text = chunk['text']
        fname = chunk['metadata'].get('filename', 'unknown')
        
        emb = get_embedding(text)
        vectors.append(emb)
        texts.append(text)
        filenames.append(fname)
        
    data = [texts, filenames, vectors]
    res = info_collection.insert(data)
    info_collection.flush()
    # Pymilvus 2.x MutationResult compatibility
    return len(res.primary_keys)

def search_documents(query: str, top_k: int = 5):
    query_emb = get_embedding(query)
    
    search_params = {
        "metric_type": "COSINE",
        "params": {"nprobe": 10},
    }
    
    results = info_collection.search(
        data=[query_emb],
        anns_field="vector",
        param=search_params,
        limit=top_k,
        output_fields=["text", "file_name"]
    )
    
    ret = []
    for hits in results:
        for hit in hits:
            ret.append({
                "id": hit.id,
                "score": hit.score,
                "text": hit.entity.get("text"),
                "metadata": {"filename": hit.entity.get("file_name")}
            })
    return ret

def text_splitter(text: str, chunk_size: int = 1024, separator: str = "\n"):
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        if end >= len(text):
            chunks.append(text[start:])
            break
        
        split_point = text.rfind(separator, start, end)
        
        if split_point == -1 or split_point < start:
             split_point = end
        else:
             split_point += len(separator) 

        chunks.append(text[start:split_point])
        start = split_point
        
    return chunks

def chat_with_context(question: str, context_chunks: List[Dict]):
    context_str = "\n\n".join([f"Source ({c['metadata']['filename']}): {c['text']}" for c in context_chunks])
    
    system_prompt = f"""You are a helpful assistant. Use the following context to answer the user's question. 
If the answer is not in the context, say you don't know.

Context:
{context_str}
"""
    
    messages = [
        {'role': 'system', 'content': system_prompt},
        {'role': 'user', 'content': question}
    ]
    
    response = ollama.chat(model=CHAT_MODEL, messages=messages)
    return response['message']['content']

def get_all_embeddings(limit: int, offset: int):
    # Milvus basic query
    res = info_collection.query(
        expr="id >= 0", 
        output_fields=["text", "file_name"],
        limit=limit,
        offset=offset
    )
    return res
