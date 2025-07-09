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
    
    @patch('main.ollama_service')
    def test_chat_endpoint_with_history(self, mock_service):
        """Test chat request with conversation history"""
        mock_service.invoke_llm.return_value = {
            "error": None,
            "content": "Hello! How can I help you?",
            "metadata": {"model": "test-model", "total_tokens": 6}
        }
        
        response = self.client.post("/chat", json={
            "message": "Hello",
            "conversation_id": "test-123",
            "history": [
                {"role": "user", "content": "Hi there"},
                {"role": "assistant", "content": "Hello! How can I help you?"}
            ]
        })
        
        assert response.status_code == 200
        data = response.json()
        assert data["response"] == "Hello! How can I help you?"
        assert data["conversation_id"] == "test-123"
        # Verify that history was passed to the service
        mock_service.invoke_llm.assert_called_once()
        call_args = mock_service.invoke_llm.call_args
        assert call_args[0][0] == "Hello"  # message
        assert len(call_args[0][1]) == 2  # history length
        assert call_args[0][1][0]["role"] == "user"
        assert call_args[0][1][0]["content"] == "Hi there"

    @patch('main.ollama_service')
    def test_chat_stream_endpoint_success(self, mock_service):
        """Test successful streaming chat request"""
        # Mock streaming chunks
        mock_service.stream_llm.return_value = [
            {"error": None, "content": "Hello", "metadata": None},
            {"error": None, "content": " there!", "metadata": {"model": "test-model", "total_tokens": 2}}
        ]
        
        response = self.client.post("/chat/stream", json={
            "message": "Hello",
            "conversation_id": "test-123"
        })
        
        assert response.status_code == 200
        # For streaming response, we can't easily test the content without more complex mocking
        # but we can verify the response type and status
        assert "text/plain" in response.headers.get("content-type", "")

    @patch('main.ollama_service')
    def test_chat_stream_endpoint_with_history(self, mock_service):
        """Test streaming chat request with conversation history"""
        mock_service.stream_llm.return_value = [
            {"error": None, "content": "Hello", "metadata": None},
            {"error": None, "content": " there!", "metadata": {"model": "test-model", "total_tokens": 2}}
        ]
        
        response = self.client.post("/chat/stream", json={
            "message": "Hello",
            "conversation_id": "test-123",
            "history": [
                {"role": "user", "content": "Previous message"},
                {"role": "assistant", "content": "Previous response"}
            ]
        })
        
        assert response.status_code == 200
        # Verify that history was passed to the service
        mock_service.stream_llm.assert_called_once()
        call_args = mock_service.stream_llm.call_args
        assert call_args[0][0] == "Hello"  # message
        assert len(call_args[0][1]) == 2  # history length

    @patch('main.ollama_service')
    def test_chat_stream_endpoint_error(self, mock_service):
        """Test streaming chat request with error"""
        mock_service.stream_llm.return_value = [
            {"error": "LLM not available", "content": None, "metadata": None}
        ]
        
        response = self.client.post("/chat/stream", json={
            "message": "Hello",
            "conversation_id": "test-123"
        })
        
        assert response.status_code == 200
        # Error handling is done within the streaming response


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

    def test_invoke_llm_with_history(self):
        """Test LLM invocation with conversation history"""
        mock_response = Mock()
        mock_response.content = "Hello! How can I help you?"
        self.service.llm = Mock()
        self.service.llm.invoke.return_value = mock_response
        
        # Use dictionary objects (as they are passed from the frontend)
        history = [
            {"role": "user", "content": "Hi there"},
            {"role": "assistant", "content": "Hello!"}
        ]
        
        result = self.service.invoke_llm("What's the weather?", history)
        
        assert result["error"] is None
        assert result["content"] == "Hello! How can I help you?"
        assert result["metadata"]["model"] == LLM_MODEL
        # Verify that the LLM was called with formatted messages
        self.service.llm.invoke.assert_called_once()
        call_args = self.service.llm.invoke.call_args[0][0]
        assert len(call_args) == 4  # system + 2 history + 1 new message

    def test_stream_llm_with_history(self):
        """Test LLM streaming with conversation history"""
        # Mock streaming chunks
        mock_chunk1 = Mock()
        mock_chunk1.content = "Hello"
        mock_chunk2 = Mock()
        mock_chunk2.content = " there!"
        
        self.service.llm = Mock()
        self.service.llm.stream.return_value = [mock_chunk1, mock_chunk2]
        
        # Use dictionary objects (as they are passed from the frontend)
        history = [
            {"role": "user", "content": "Hi there"},
            {"role": "assistant", "content": "Hello!"}
        ]
        
        chunks = list(self.service.stream_llm("What's the weather?", history))
        
        assert len(chunks) == 2
        assert chunks[0]["content"] == "Hello"
        assert chunks[1]["content"] == " there!"
        # Verify that the LLM was called with formatted messages
        self.service.llm.stream.assert_called_once()
        call_args = self.service.llm.stream.call_args[0][0]
        assert len(call_args) == 4  # system + 2 history + 1 new message

    def test_build_message_history_no_history(self):
        """Test message history building without history"""
        message_list = self.service._build_message_history(None, "Hello")
        
        assert len(message_list) == 2  # system + user message
        assert message_list[0].type == "system"
        assert message_list[1].type == "human"
        assert message_list[1].content == "Hello"

    def test_build_message_history_with_history(self):
        """Test message history building with history"""
        history = [
            {"role": "user", "content": "Hi"},
            {"role": "assistant", "content": "Hello!"}
        ]
        
        message_list = self.service._build_message_history(history, "What's the weather?")
        
        assert len(message_list) == 4  # system + 2 history + 1 new message
        assert message_list[0].type == "system"
        assert message_list[1].type == "human"
        assert message_list[1].content == "Hi"
        assert message_list[2].type == "ai"
        assert message_list[2].content == "Hello!"
        assert message_list[3].type == "human"
        assert message_list[3].content == "What's the weather?"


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


class TestRequestModels:
    """Test cases for request/response models"""
    
    def test_chat_request_valid(self):
        """Test valid ChatRequest"""
        from main import ChatRequest
        
        request = ChatRequest(message="Hello", conversation_id="test-123")
        
        assert request.message == "Hello"
        assert request.conversation_id == "test-123"
        assert request.history is None
    
    def test_chat_request_with_history(self):
        """Test ChatRequest with conversation history"""
        from main import ChatRequest, ChatMessage
        
        history = [
            ChatMessage(role="user", content="Hi"),
            ChatMessage(role="assistant", content="Hello!")
        ]
        
        request = ChatRequest(
            message="What's the weather?",
            conversation_id="test-123",
            history=history
        )
        
        assert request.message == "What's the weather?"
        assert request.conversation_id == "test-123"
        assert len(request.history) == 2
        assert request.history[0].role == "user"
        assert request.history[0].content == "Hi"
        assert request.history[1].role == "assistant"
        assert request.history[1].content == "Hello!"
    
    def test_chat_request_optional_conversation_id(self):
        """Test ChatRequest with optional conversation_id"""
        from main import ChatRequest
        
        request = ChatRequest(message="Hello")
        
        assert request.message == "Hello"
        assert request.conversation_id is None
        assert request.history is None
    
    def test_chat_message_model(self):
        """Test ChatMessage model"""
        from main import ChatMessage
        
        message = ChatMessage(role="user", content="Hello world")
        
        assert message.role == "user"
        assert message.content == "Hello world"
    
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


class TestTTS:
    def setup_method(self):
        self.client = TestClient(app)

    def test_tts_providers(self):
        response = self.client.get("/tts/providers")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)
        assert "browser" in data

    def test_tts_voices(self):
        response = self.client.get("/tts/voices")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, dict)

    @patch("main.tts_service.generate_openai_speech", return_value=b"FAKEAUDIO")
    def test_tts_openai_generate(self, mock_generate):
        response = self.client.post("/tts/openai/generate", json={
            "text": "Hello world",
            "voice": "nova",
            "model": "tts-1-hd",
            "speed": 1.0
        })
        assert response.status_code == 200
        assert response.content == b"FAKEAUDIO"

    @patch("main.tts_service.generate_azure_speech", return_value=b"FAKEAUDIO")
    def test_tts_azure_generate(self, mock_generate):
        response = self.client.post("/tts/azure/generate", json={
            "text": "Hello world",
            "voice": "en-US-JennyNeural",
            "rate": "medium",
            "pitch": "medium"
        })
        assert response.status_code == 200
        assert response.content == b"FAKEAUDIO"

    @patch("main.tts_service.generate_elevenlabs_speech", return_value=b"FAKEAUDIO")
    def test_tts_elevenlabs_generate(self, mock_generate):
        response = self.client.post("/tts/elevenlabs/generate", json={
            "text": "Hello world",
            "voice_id": "EXAVITQu4vr4xnSDxMaL",
            "model_id": "eleven_turbo_v2",
            "voice_settings": {"stability": 0.5, "similarity_boost": 0.75, "style": 0.5, "use_speaker_boost": True}
        })
        assert response.status_code == 200
        assert response.content == b"FAKEAUDIO"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
