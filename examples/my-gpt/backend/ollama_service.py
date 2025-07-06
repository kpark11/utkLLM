import os
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
import requests
from logger_config import logger

# Get service-specific logger
service_logger = logger.getChild('ollama_service')

# Environment variables for endpoint and model
OLLAMA_BASE_URL = os.getenv('OLLAMA_BASE_URL', 'http://viridian.ise.utk.edu:11434')  # Base URL
LLM_MODEL = os.getenv('LLM_MODEL', 'llama3')  # llama3; deepseek-r1:8b

class OllamaService:
    def __init__(self):
        self.llm = None
        self.LLM_MODEL = LLM_MODEL
        self.OLLAMA_BASE_URL = OLLAMA_BASE_URL
        self.initialize_llm()
    
    def initialize_llm(self):
        """Initialize the LLM model"""
        try:
            service_logger.info(f"Initializing LLM with model: {LLM_MODEL} at {OLLAMA_BASE_URL}")
            self.llm = ChatOllama(
                temperature=0,
                model=LLM_MODEL,
                base_url=OLLAMA_BASE_URL  # Use base URL, not full endpoint
            )
            service_logger.info(f"LLM initialized successfully with model: {LLM_MODEL}")
        except Exception as e:
            service_logger.error(f"Error initializing LLM: {e}", exc_info=True)
            self.llm = None
    
    def stream_llm(self, question: str):
        """Stream the LLM model response with a question"""
        if self.llm is None:
            service_logger.error("Attempted to stream with uninitialized LLM")
            yield {
                "error": "LLM not initialized",
                "content": None,
                "metadata": None
            }
            return
        
        try:
            service_logger.info(f"Starting stream for question: {question[:50]}...")
            total_content = ""
            chunk_count = 0
            
            for chunk in self.llm.stream(question):
                chunk_count += 1
                if chunk.content:
                    total_content += chunk.content
                
                # Debug logging - only for first few chunks to avoid spam
                if chunk_count <= 3:
                    service_logger.debug(f"Streaming chunk {chunk_count}: '{chunk.content}' (length: {len(chunk.content) if chunk.content else 0})")
                
                yield {
                    "error": None,
                    "content": chunk.content,
                    "metadata": {
                        "model": LLM_MODEL,  # Use the configured model name
                        "total_tokens": len(total_content.split()) if total_content else 0  # Rough word count
                    }
                }
            
            service_logger.info(f"Streaming completed: {chunk_count} chunks, {len(total_content)} characters")
                
        except requests.exceptions.RequestException as e:
            service_logger.error(f"Request error during streaming: {e}", exc_info=True)
            yield {
                "error": f"Request error: {str(e)}",
                "content": None,
                "metadata": None
            }
        except Exception as e:
            service_logger.error(f"Error streaming LLM: {e}", exc_info=True)
            yield {
                "error": f"Error streaming LLM: {str(e)}",
                "content": None,
                "metadata": None
            }
    
    def invoke_llm(self, question: str) -> dict:
        """Invoke the LLM model with a question"""
        if self.llm is None:
            service_logger.error("Attempted to invoke uninitialized LLM")
            return {
                "error": "LLM not initialized",
                "content": None,
                "metadata": None
            }
        
        try:
            service_logger.info(f"Invoking LLM for question: {question[:50]}...")
            response = self.llm.invoke(question)
            
            service_logger.info(f"LLM response received: {len(response.content)} characters")
            
            return {
                "error": None,
                "content": response.content,
                "metadata": {
                    "model": LLM_MODEL,  # Use the configured model name
                    "total_tokens": len(response.content.split()) if response.content else 0  # Rough word count
                }
            }
        except requests.exceptions.RequestException as e:
            service_logger.error(f"Request error: {e}", exc_info=True)
            return {
                "error": f"Request error: {str(e)}",
                "content": None,
                "metadata": None
            }
        except Exception as e:
            service_logger.error(f"Error invoking LLM: {e}", exc_info=True)
            return {
                "error": f"Error invoking LLM: {str(e)}",
                "content": None,
                "metadata": None
            }
    
    def health_check(self) -> bool:
        """Check if the LLM service is healthy"""
        if self.llm is None:
            service_logger.warning("Health check failed: LLM not initialized")
            return False
        
        try:
            service_logger.debug("Performing health check")
            # Try a simple request
            response = self.llm.invoke("Hello")
            is_healthy = response is not None
            service_logger.info(f"Health check result: {'healthy' if is_healthy else 'unhealthy'}")
            return is_healthy
        except Exception as e:
            service_logger.error(f"Health check failed: {e}", exc_info=True)
            return False

# Global service instance
ollama_service = OllamaService()
