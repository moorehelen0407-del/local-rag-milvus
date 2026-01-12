# Introduction to Local RAG

## Components
1. **Ollama**: A tool to run open source LLMs locally. We use it for Embeddings (Qwen) and Chat (Gemma).
2. **Milvus**: A high-performance vector database. We use it to store embeddings.
3. **FastAPI**: The backend framework.
4. **React**: The frontend library.

## How it works
The user uploads a document. The backend splits it into chunks, embeds them using Ollama, and stores vectors in Milvus.
When the user asks a question, we embed the question, search Milvus for top-k similar chunks, and pass them as context to the LLM.
