"""
Unit tests for My GPT backend
"""
import pytest
import sys
import os
from unittest.mock import Mock, patch, MagicMock
from fastapi.testclient import TestClient

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from main import app
from ollama_service import OllamaService, LLM_MODEL, OLLAMA_BASE_URL

class TestMain:
    """Test cases for main.py endpoints"""
    
    def setup_method(self):
        """Set up test client"""
        self.client = TestClient(app)
    
    def test_root_endpoint(self):
        """Test the root endpoint"""
        response = self.client.get("/")
        assert response.status_code == 200
        assert "My GPT Backend is running!" in response.json()["message"]
    
    @patch('main.ollama_service')
    def test_health_check_healthy(self, mock_service):
        """Test health check when service is healthy"""
        mock_service.health_check.return_value = True
        mock_service.LLM_MODEL = "test-model"
        mock_service.OLLAMA_BASE_URL = "http://test:11434"
        
        response = self.client.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert data["service_healthy"] is True
        assert data["model"] == "test-model"
        assert data["base_url"] == "http://test:11434"
    
    @patch('main.ollama_service')
    def test_health_check_unhealthy(self, mock_service):
        """Test health check when service is unhealthy"""
        mock_service.health_check.return_value = False
        mock_service.LLM_MODEL = "test-model"
        mock_service.OLLAMA_BASE_URL = "http://test:11434"
        
        response = self.client.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "unhealthy"
        assert data["service_healthy"] is False
    
    @patch('main.ollama_service')
    def test_chat_endpoint_success(self, mock_service):
        """Test successful chat request"""
        mock_service.invoke_llm.return_value = {
            "error": None,
            "content": "Hello! How can I help you?",
            "metadata": {"model": "test-model", "total_tokens": 6}
        }
        
        response = self.client.post("/chat", json={
            "message": "Hello",
            "conversation_id": "test-123"
        })
        
        assert response.status_code == 200
        data = response.json()
        assert data["response"] == "Hello! How can I help you?"
        assert data["conversation_id"] == "test-123"
        assert data["metadata"]["model"] == "test-model"
        assert data["error"] is None
    
    @patch('main.ollama_service')
    def test_chat_endpoint_llm_error(self, mock_service):
        """Test chat request with LLM error"""
        mock_service.invoke_llm.return_value = {
            "error": "LLM not available",
            "content": None,
            "metadata": None
        }
        
        response = self.client.post("/chat", json={
            "message": "Hello",
            "conversation_id": "test-123"
        })
        
        assert response.status_code == 500
        assert "LLM not available" in response.json()["detail"]
    
    def test_chat_endpoint_invalid_request(self):
        """Test chat request with missing required fields"""
        response = self.client.post("/chat", json={
            "conversation_id": "test-123"
            # Missing 'message' field
        })
        
        assert response.status_code == 422  # Validation error
    
    @patch('main.ollama_service')
    def test_models_endpoint(self, mock_service):
        """Test models endpoint"""
        mock_service.LLM_MODEL = "test-model"
        mock_service.OLLAMA_BASE_URL = "http://test:11434"
        
        response = self.client.get("/models")
        
        assert response.status_code == 200
        data = response.json()
        assert data["current_model"] == "test-model"
        assert data["base_url"] == "http://test:11434"


class TestOllamaService:
    """Test cases for OllamaService"""
    
    def setup_method(self):
        """Set up test service"""
        with patch('ollama_service.ChatOllama'):
            self.service = OllamaService()
    
    @patch('ollama_service.ChatOllama')
    def test_initialize_llm_success(self, mock_chat_ollama):
        """Test successful LLM initialization"""
        mock_llm = Mock()
        mock_chat_ollama.return_value = mock_llm
        
        service = OllamaService()
        
        assert service.llm == mock_llm
        mock_chat_ollama.assert_called_once_with(
            temperature=0,
            model=LLM_MODEL,
            base_url=OLLAMA_BASE_URL
        )
    
    @patch('ollama_service.ChatOllama')
    def test_initialize_llm_failure(self, mock_chat_ollama):
        """Test LLM initialization failure"""
        mock_chat_ollama.side_effect = Exception("Connection failed")
        
        service = OllamaService()
        
        assert service.llm is None
    
    def test_invoke_llm_not_initialized(self):
        """Test invoke_llm when LLM is not initialized"""
        self.service.llm = None
        
        result = self.service.invoke_llm("Hello")
        
        assert result["error"] == "LLM not initialized"
        assert result["content"] is None
        assert result["metadata"] is None
    
    def test_invoke_llm_success(self):
        """Test successful LLM invocation"""
        mock_response = Mock()
        mock_response.content = "Hello! How can I help you?"
        self.service.llm = Mock()
        self.service.llm.invoke.return_value = mock_response
        
        result = self.service.invoke_llm("Hello")
        
        assert result["error"] is None
        assert result["content"] == "Hello! How can I help you?"
        assert result["metadata"]["model"] == LLM_MODEL
        assert result["metadata"]["total_tokens"] == 6  # Word count
    
    def test_invoke_llm_request_exception(self):
        """Test LLM invocation with request exception"""
        import requests
        self.service.llm = Mock()
        self.service.llm.invoke.side_effect = requests.exceptions.RequestException("Network error")
        
        result = self.service.invoke_llm("Hello")
        
        assert "Request error" in result["error"]
        assert result["content"] is None
    
    def test_stream_llm_not_initialized(self):
        """Test stream_llm when LLM is not initialized"""
        self.service.llm = None
        
        chunks = list(self.service.stream_llm("Hello"))
        
        assert len(chunks) == 1
        assert chunks[0]["error"] == "LLM not initialized"
    
    def test_stream_llm_success(self):
        """Test successful LLM streaming"""
        # Mock streaming chunks
        mock_chunk1 = Mock()
        mock_chunk1.content = "Hello"
        mock_chunk2 = Mock()
        mock_chunk2.content = " there!"
        
        self.service.llm = Mock()
        self.service.llm.stream.return_value = [mock_chunk1, mock_chunk2]
        
        chunks = list(self.service.stream_llm("Hello"))
        
        assert len(chunks) == 2
        assert chunks[0]["content"] == "Hello"
        assert chunks[1]["content"] == " there!"
        assert all(chunk["error"] is None for chunk in chunks)
        assert chunks[1]["metadata"]["total_tokens"] == 2  # Word count for "Hello there!"
    
    def test_health_check_not_initialized(self):
        """Test health check when LLM is not initialized"""
        self.service.llm = None
        
        result = self.service.health_check()
        
        assert result is False
    
    def test_health_check_success(self):
        """Test successful health check"""
        mock_response = Mock()
        self.service.llm = Mock()
        self.service.llm.invoke.return_value = mock_response
        
        result = self.service.health_check()
        
        assert result is True
    
    def test_health_check_failure(self):
        """Test health check failure"""
        self.service.llm = Mock()
        self.service.llm.invoke.side_effect = Exception("Service unavailable")
        
        result = self.service.health_check()
        
        assert result is False


class TestRequestModels:
    """Test cases for request/response models"""
    
    def test_chat_request_valid(self):
        """Test valid ChatRequest"""
        from main import ChatRequest
        
        request = ChatRequest(message="Hello", conversation_id="test-123")
        
        assert request.message == "Hello"
        assert request.conversation_id == "test-123"
    
    def test_chat_request_optional_conversation_id(self):
        """Test ChatRequest with optional conversation_id"""
        from main import ChatRequest
        
        request = ChatRequest(message="Hello")
        
        assert request.message == "Hello"
        assert request.conversation_id is None
    
    def test_chat_response_model(self):
        """Test ChatResponse model"""
        from main import ChatResponse
        
        response = ChatResponse(
            response="Hello!",
            conversation_id="test-123",
            metadata={"model": "test", "tokens": 1},
            error=None
        )
        
        assert response.response == "Hello!"
        assert response.conversation_id == "test-123"
        assert response.metadata["model"] == "test"
        assert response.error is None


# Integration tests
class TestIntegration:
    """Integration test cases"""
    
    def setup_method(self):
        """Set up test client"""
        self.client = TestClient(app)
    
    @patch('main.ollama_service.invoke_llm')
    @patch('main.ollama_service.health_check')
    def test_full_chat_flow(self, mock_health_check, mock_invoke_llm):
        """Test full chat flow from request to response"""
        # Mock health check to return healthy
        mock_health_check.return_value = True
        
        # Mock LLM response
        mock_invoke_llm.return_value = {
            "error": None,
            "content": "I'm a helpful AI assistant!",
            "metadata": {"model": "test-model", "total_tokens": 6}
        }
        
        # Test health check first
        health_response = self.client.get("/health")
        assert health_response.status_code == 200
        
        # Test chat request
        chat_response = self.client.post("/chat", json={
            "message": "Who are you?",
            "conversation_id": "test-conversation"
        })
        
        assert chat_response.status_code == 200
        data = chat_response.json()
        assert data["response"] == "I'm a helpful AI assistant!"
        assert data["conversation_id"] == "test-conversation"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
