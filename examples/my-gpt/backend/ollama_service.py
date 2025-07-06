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
                    "model": response.response_metadata.get('model', 'unknown'),
                    "total_tokens": response.usage_metadata.get('total_tokens', 'N/A') if hasattr(response, 'usage_metadata') else 'N/A'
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
