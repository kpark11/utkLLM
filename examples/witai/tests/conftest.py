import pytest
import os
import sys
import base64
from unittest.mock import patch, MagicMock

# Add the parent directory to the path so we can import app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import app

@pytest.fixture
def client():
    """Create a test client for the Flask application"""
    app.app.config['TESTING'] = True
    app.app.config['WIT_AI_TOKEN'] = 'test_token_12345'
    with app.app.test_client() as client:
        yield client

@pytest.fixture
def mock_env_token():
    """Mock environment token for testing"""
    with patch.dict(os.environ, {'WIT_AI_TOKEN': 'test_token_12345'}):
        yield

@pytest.fixture
def sample_audio_data():
    """Sample audio data for testing"""
    return b'\x00\x01\x02\x03\x04\x05' * 100  # Mock binary audio data

@pytest.fixture
def sample_voices_response():
    """Sample voices API response"""
    return {
        "en_US": [
            {
                "name": "wit$Rebecca",
                "locale": "en_US",
                "gender": "female",
                "styles": ["default", "soft", "formal", "fast", "projected"],
                "supported_features": ["style", "pitch", "speed", "sfx"]
            },
            {
                "name": "wit$Charlie",
                "locale": "en_US", 
                "gender": "male",
                "styles": ["default", "soft", "fast", "projected"],
                "supported_features": ["style", "pitch", "speed", "sfx"]
            }
        ],
        "en_CA": [
            {
                "name": "wit$Rosie",
                "locale": "en_CA",
                "gender": "female", 
                "styles": ["default", "soft", "formal", "fast", "projected"],
                "supported_features": ["style", "pitch", "speed", "sfx"]
            }
        ]
    }

@pytest.fixture
def mock_successful_synthesis_response(sample_audio_data):
    """Mock successful synthesis API response"""
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.content = sample_audio_data
    mock_response.headers = {'content-type': 'audio/wav'}
    return mock_response

@pytest.fixture
def mock_successful_voices_response(sample_voices_response):
    """Mock successful voices API response"""
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = sample_voices_response
    mock_response.headers = {'content-type': 'application/json'}
    return mock_response
