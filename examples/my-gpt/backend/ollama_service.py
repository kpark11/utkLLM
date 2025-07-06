import os
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
import requests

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
            self.llm = ChatOllama(
                temperature=0,
                model=LLM_MODEL,
                base_url=OLLAMA_BASE_URL  # Use base URL, not full endpoint
            )
            print(f"LLM initialized successfully with model: {LLM_MODEL}")
        except Exception as e:
            print(f"Error initializing LLM: {e}")
            self.llm = None
    
    def stream_llm(self, question: str):
        """Stream the LLM model response with a question"""
        if self.llm is None:
            yield {
                "error": "LLM not initialized",
                "content": None,
                "metadata": None
            }
            return
        
        try:
            total_content = ""
            chunk_count = 0
            
            for chunk in self.llm.stream(question):
                chunk_count += 1
                if chunk.content:
                    total_content += chunk.content
                
                # Debug: Print the chunk content to see streaming granularity
                print(f"Streaming chunk: '{chunk.content}' (length: {len(chunk.content) if chunk.content else 0})")
                
                # Debug: Print metadata to see what we're getting
                if chunk_count <= 3:  # Only print for first few chunks to avoid spam
                    print(f"Chunk attributes: {[attr for attr in dir(chunk) if not attr.startswith('_')]}")
                    if hasattr(chunk, 'response_metadata'):
                        print(f"Response metadata: {getattr(chunk, 'response_metadata', None)}")
                    if hasattr(chunk, 'usage_metadata'):
                        print(f"Usage metadata: {getattr(chunk, 'usage_metadata', None)}")
                
                yield {
                    "error": None,
                    "content": chunk.content,
                    "metadata": {
                        "model": LLM_MODEL,  # Use the configured model name
                        "total_tokens": len(total_content.split()) if total_content else 0  # Rough word count
                    }
                }
        except requests.exceptions.RequestException as e:
            print(f"Request error: {e}")
            yield {
                "error": f"Request error: {str(e)}",
                "content": None,
                "metadata": None
            }
        except Exception as e:
            print(f"Error streaming LLM: {e}")
            yield {
                "error": f"Error streaming LLM: {str(e)}",
                "content": None,
                "metadata": None
            }
    
    def invoke_llm(self, question: str) -> dict:
        """Invoke the LLM model with a question"""
        if self.llm is None:
            return {
                "error": "LLM not initialized",
                "content": None,
                "metadata": None
            }
        
        try:
            response = self.llm.invoke(question)
            
            return {
                "error": None,
                "content": response.content,
                "metadata": {
                    "model": LLM_MODEL,  # Use the configured model name
                    "total_tokens": len(response.content.split()) if response.content else 0  # Rough word count
                }
            }
        except requests.exceptions.RequestException as e:
            print(f"Request error: {e}")
            return {
                "error": f"Request error: {str(e)}",
                "content": None,
                "metadata": None
            }
        except Exception as e:
            print(f"Error invoking LLM: {e}")
            return {
                "error": f"Error invoking LLM: {str(e)}",
                "content": None,
                "metadata": None
            }
    
    def health_check(self) -> bool:
        """Check if the LLM service is healthy"""
        if self.llm is None:
            return False
        
        try:
            # Try a simple request
            response = self.llm.invoke("Hello")
            return response is not None
        except Exception as e:
            print(f"Health check failed: {e}")
            return False

# Global service instance
ollama_service = OllamaService()
