from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import logging
import json
from ollama_service import ollama_service

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="My GPT Backend",
    description="A FastAPI backend for ChatGPT-like interface using Ollama",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # React app
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None

class ChatResponse(BaseModel):
    response: str
    conversation_id: Optional[str] = None
    metadata: Optional[dict] = None
    error: Optional[str] = None

class HealthResponse(BaseModel):
    status: str
    service_healthy: bool
    model: str
    base_url: str

@app.get("/")
async def root():
    """Root endpoint"""
    return {"message": "My GPT Backend is running!"}

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    service_healthy = ollama_service.health_check()
    return HealthResponse(
        status="healthy" if service_healthy else "unhealthy",
        service_healthy=service_healthy,
        model=ollama_service.LLM_MODEL,
        base_url=ollama_service.OLLAMA_BASE_URL
    )

@app.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat endpoint - send message to Ollama and get response"""
    try:
        logger.info(f"Received chat request: {request.message[:50]}...")
        
        # Invoke the LLM
        result = ollama_service.invoke_llm(request.message)
        
        if result["error"]:
            raise HTTPException(status_code=500, detail=result["error"])
        
        logger.info(f"LLM response received: {result['content'][:50]}...")
        
        return ChatResponse(
            response=result["content"],
            conversation_id=request.conversation_id,
            metadata=result["metadata"],
            error=None
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in chat endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    """Streaming chat endpoint - send message to Ollama and get streaming response"""
    try:
        logger.info(f"Received streaming chat request: {request.message[:50]}...")
        
        async def generate():
            try:
                # Stream the response from Ollama
                for chunk in ollama_service.stream_llm(request.message):
                    if chunk["error"]:
                        yield f"data: {json.dumps({'error': chunk['error']})}\n\n"
                        break
                    
                    if chunk["content"]:
                        yield f"data: {json.dumps({'content': chunk['content'], 'metadata': chunk.get('metadata')})}\n\n"
                
                # Send completion signal
                yield f"data: {json.dumps({'done': True})}\n\n"
                
            except Exception as e:
                logger.error(f"Error in streaming generation: {str(e)}")
                yield f"data: {json.dumps({'error': f'Streaming error: {str(e)}'})}\n\n"
        
        return StreamingResponse(
            generate(),
            media_type="text/plain",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Headers": "*",
            }
        )
    
    except Exception as e:
        logger.error(f"Error in chat stream endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.get("/models")
async def get_models():
    """Get available models"""
    return {
        "current_model": ollama_service.LLM_MODEL,
        "base_url": ollama_service.OLLAMA_BASE_URL
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
