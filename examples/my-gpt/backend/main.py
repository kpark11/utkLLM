from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import json
from logger_config import logger
from ollama_service import ollama_service

# Configure logging
app_logger = logger.getChild('main')

app = FastAPI(
    title="My GPT Backend",
    description="A FastAPI backend for ChatGPT-like interface using Ollama",
    version="1.0.0",
    docs_url="/docs",  # Swagger UI (default)
    redoc_url="/redoc",  # ReDoc alternative
    openapi_url="/openapi.json"  # OpenAPI schema
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://localhost:3002", "http://viridian.ise.utk.edu:3002"],  # React app
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class ChatMessage(BaseModel):
    role: str  # 'user' or 'assistant'
    content: str

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None
    history: Optional[list[ChatMessage]] = None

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

@app.get("/", tags=["Health"])
async def root():
    """Root endpoint - Basic service status"""
    return {"message": "My GPT Backend is running!"}

@app.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check():
    """Health check endpoint - Check if Ollama service is available"""
    app_logger.info("Health check requested")
    service_healthy = ollama_service.health_check()
    
    response = HealthResponse(
        status="healthy" if service_healthy else "unhealthy",
        service_healthy=service_healthy,
        model=ollama_service.LLM_MODEL,
        base_url=ollama_service.OLLAMA_BASE_URL
    )
    
    app_logger.info(f"Health check result: {response.status}")
    return response

@app.post("/chat", response_model=ChatResponse, tags=["Chat"])
async def chat(request: ChatRequest):
    """
    Chat endpoint - Send message to Ollama and get response
    
    - **message**: Your message to send to the AI
    - **conversation_id**: Optional conversation identifier for context
    - **history**: Optional conversation history for context-aware responses
    
    Returns a complete response from the AI model with full conversation context.
    """
    try:
        app_logger.info(f"Received chat request from conversation {request.conversation_id}: {request.message[:50]}... with {len(request.history) if request.history else 0} history messages")
        
        # Convert history to simple dict format for ollama_service
        history = []
        if request.history:
            history = [{"role": msg.role, "content": msg.content} for msg in request.history]
        
        # Invoke the LLM with conversation history
        result = ollama_service.invoke_llm(request.message, history)
        
        if result["error"]:
            app_logger.error(f"LLM error: {result['error']}")
            raise HTTPException(status_code=500, detail=result["error"])
        
        app_logger.info(f"LLM response generated: {len(result['content'])} characters")
        
        return ChatResponse(
            response=result["content"],
            conversation_id=request.conversation_id,
            metadata=result["metadata"],
            error=None
        )
    
    except HTTPException:
        raise
    except Exception as e:
        app_logger.error(f"Error in chat endpoint: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.post("/chat/stream", tags=["Chat"])
async def chat_stream(request: ChatRequest):
    """
    Streaming chat endpoint - Send message to Ollama and get streaming response
    
    - **message**: Your message to send to the AI
    - **conversation_id**: Optional conversation identifier for context
    - **history**: Optional conversation history for context-aware responses
    
    Returns a streaming response for real-time AI generation with full conversation context.
    """
    try:
        app_logger.info(f"Received streaming chat request from conversation {request.conversation_id}: {request.message[:50]}... with {len(request.history) if request.history else 0} history messages")
        
        async def generate():
            try:
                chunk_count = 0
                
                # Convert history to simple dict format for ollama_service
                history = []
                if request.history:
                    history = [{"role": msg.role, "content": msg.content} for msg in request.history]
                
                # Stream the response from Ollama with conversation history
                for chunk in ollama_service.stream_llm(request.message, history):
                    chunk_count += 1
                    
                    if chunk["error"]:
                        app_logger.error(f"Streaming error: {chunk['error']}")
                        yield f"data: {json.dumps({'error': chunk['error']})}\n\n"
                        break
                    
                    if chunk["content"]:
                        yield f"data: {json.dumps({'content': chunk['content'], 'metadata': chunk.get('metadata')})}\n\n"
                
                # Send completion signal
                app_logger.info(f"Streaming completed: {chunk_count} chunks sent")
                yield f"data: {json.dumps({'done': True})}\n\n"
                
            except Exception as e:
                app_logger.error(f"Error in streaming generation: {str(e)}", exc_info=True)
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
        app_logger.error(f"Error in chat stream endpoint: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.get("/models", tags=["Models"])
async def get_models():
    """
    Get available models information
    
    Returns information about the current AI model and Ollama configuration.
    """
    app_logger.info("Models info requested")
    return {
        "current_model": ollama_service.LLM_MODEL,
        "base_url": ollama_service.OLLAMA_BASE_URL
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
