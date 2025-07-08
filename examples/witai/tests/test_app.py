import unittest
import os
import sys
import json
import base64
from unittest.mock import patch, MagicMock

# Add the parent directory to the path so we can import app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import app


class TestIndexRoute(unittest.TestCase):
    """Test the main index route"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        self.client = app.app.test_client()
        
    def test_index_route_returns_200(self):
        """Test that index route returns 200 status"""
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        
    def test_index_route_returns_html(self):
        """Test that index route returns HTML content"""
        response = self.client.get('/')
        self.assertIn(b'text/html', response.content_type.encode() if response.content_type else b'')
        
    def test_index_contains_title(self):
        """Test that index page contains the app title"""
        response = self.client.get('/')
        self.assertIn(b'Text-to-Speech', response.data)


class TestVoicesRoute(unittest.TestCase):
    """Test the voices API endpoint"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token_12345'
        self.client = app.app.test_client()
        
    @patch('app.requests.get')
    def test_voices_route_success(self, mock_get):
        """Test successful voices API call"""
        # Mock successful response
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "en_US": [
                {
                    "name": "wit$Rebecca",
                    "locale": "en_US",
                    "gender": "female"
                }
            ]
        }
        mock_response.headers = {'content-type': 'application/json'}
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        self.assertEqual(response.status_code, 200)
        
        data = json.loads(response.data)
        self.assertIsInstance(data, list)
        self.assertGreater(len(data), 0)
        self.assertIn('id', data[0])
        self.assertIn('name', data[0])
        
    @patch('app.requests.get')
    def test_voices_route_api_failure(self, mock_get):
        """Test voices route when API fails"""
        # Mock API failure
        mock_response = MagicMock()
        mock_response.status_code = 401
        mock_response.text = "Unauthorized"
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        self.assertEqual(response.status_code, 200)  # Should still return 200 with fallback
        
        data = json.loads(response.data)
        self.assertIsInstance(data, list)
        # Should contain fallback Rebecca voice
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['id'], 'wit$Rebecca')
        
    @patch('app.requests.get')
    def test_voices_route_network_error(self, mock_get):
        """Test voices route when network error occurs"""
        # Mock network error
        mock_get.side_effect = Exception("Network error")
        
        response = self.client.get('/voices')
        self.assertEqual(response.status_code, 200)  # Should still return 200 with fallback
        
        data = json.loads(response.data)
        self.assertIsInstance(data, list)
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['id'], 'wit$Rebecca')


class TestSynthesizeRoute(unittest.TestCase):
    """Test the speech synthesis endpoint"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token_12345'
        self.client = app.app.test_client()
        
    def test_synthesize_missing_text(self):
        """Test synthesis with missing text"""
        response = self.client.post('/synthesize', 
                                  json={})
        self.assertEqual(response.status_code, 400)
        
        data = json.loads(response.data)
        self.assertIn('error', data)
        self.assertIn('Text is required', data['error'])
        
    def test_synthesize_empty_text(self):
        """Test synthesis with empty text"""
        response = self.client.post('/synthesize', 
                                  json={'text': ''})
        self.assertEqual(response.status_code, 400)
        
        data = json.loads(response.data)
        self.assertIn('error', data)
        
    def test_synthesize_text_too_long(self):
        """Test synthesis with text exceeding 280 characters"""
        long_text = "a" * 281
        response = self.client.post('/synthesize', 
                                  json={'text': long_text})
        self.assertEqual(response.status_code, 400)
        
        data = json.loads(response.data)
        self.assertIn('error', data)
        self.assertIn('280 characters', data['error'])
        
    @patch('app.requests.post')
    def test_synthesize_success(self, mock_post):
        """Test successful speech synthesis"""
        # Mock successful API response
        sample_audio = b'\x00\x01\x02\x03' * 100
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.content = sample_audio
        mock_response.headers = {'content-type': 'audio/wav'}
        mock_post.return_value = mock_response
        
        response = self.client.post('/synthesize', 
                                  json={
                                      'text': 'Hello world',
                                      'voice': 'wit$Rebecca',
                                      'format': 'audio/wav'
                                  })
        self.assertEqual(response.status_code, 200)
        
        data = json.loads(response.data)
        self.assertTrue(data['success'])
        self.assertIn('audio_data', data)
        self.assertIn('content_type', data)
        
        # Verify base64 encoding
        decoded_audio = base64.b64decode(data['audio_data'])
        self.assertEqual(decoded_audio, sample_audio)
        
    @patch('app.requests.post')
    def test_synthesize_bad_voice(self, mock_post):
        """Test synthesis with invalid voice"""
        # Mock API error response
        mock_response = MagicMock()
        mock_response.status_code = 400
        mock_response.json.return_value = {
            "code": "bad-request",
            "error": "Bad value: voice"
        }
        mock_response.headers = {'content-type': 'application/json'}
        mock_post.return_value = mock_response
        
        response = self.client.post('/synthesize', 
                                  json={
                                      'text': 'Hello world',
                                      'voice': 'wit$InvalidVoice'
                                  })
        self.assertEqual(response.status_code, 400)
        
        data = json.loads(response.data)
        self.assertIn('error', data)
        self.assertIn('Bad value: voice', data['error'])
        
    @patch('app.requests.post')
    def test_synthesize_network_error(self, mock_post):
        """Test synthesis with network error"""
        # Mock network error
        mock_post.side_effect = Exception("Connection timeout")
        
        response = self.client.post('/synthesize', 
                                  json={
                                      'text': 'Hello world',
                                      'voice': 'wit$Rebecca'
                                  })
        self.assertEqual(response.status_code, 500)
        
        data = json.loads(response.data)
        self.assertIn('error', data)
        
    def test_synthesize_defaults(self):
        """Test synthesis with default parameters"""
        with patch('app.requests.post') as mock_post:
            # Mock successful response
            mock_response = MagicMock()
            mock_response.status_code = 200
            mock_response.content = b'audio_data'
            mock_response.headers = {'content-type': 'audio/wav'}
            mock_post.return_value = mock_response
            
            response = self.client.post('/synthesize', 
                                      json={'text': 'Hello'})
            
            # Check that default values were used
            mock_post.assert_called_once()
            args, kwargs = mock_post.call_args
            
            self.assertIn('json', kwargs)
            payload = kwargs['json']
            self.assertEqual(payload['voice'], 'wit$Rebecca')  # Default voice


class TestDebugRoute(unittest.TestCase):
    """Test the debug endpoint"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token_12345'
        self.client = app.app.test_client()
        
    @patch('app.requests.get')
    @patch('app.requests.post')
    def test_debug_route_success(self, mock_post, mock_get):
        """Test debug route with successful API calls"""
        # Mock voices API response
        mock_voices_response = MagicMock()
        mock_voices_response.status_code = 200
        mock_voices_response.json.return_value = {"en_US": []}
        mock_voices_response.headers = {'content-type': 'application/json'}
        mock_get.return_value = mock_voices_response
        
        # Mock synthesis API response
        mock_synthesis_response = MagicMock()
        mock_synthesis_response.status_code = 200
        mock_synthesis_response.content = b'test_audio'
        mock_synthesis_response.headers = {'content-type': 'audio/wav'}
        mock_post.return_value = mock_synthesis_response
        
        response = self.client.get('/debug')
        self.assertEqual(response.status_code, 200)
        
        data = json.loads(response.data)
        self.assertIn('token_configured', data)
        self.assertIn('voices_api_test', data)
        self.assertIn('synthesis_api_test', data)
        self.assertTrue(data['token_configured'])
        self.assertTrue(data['voices_api_test']['success'])
        self.assertTrue(data['synthesis_api_test']['success'])
        
    @patch('app.WIT_AI_TOKEN', None)
    def test_debug_route_no_token(self):
        """Test debug route without token"""
        response = self.client.get('/debug')
        self.assertEqual(response.status_code, 200)
        
        data = json.loads(response.data)
        self.assertFalse(data['token_configured'])


class TestAppConfiguration(unittest.TestCase):
    """Test application configuration"""
    
    def test_token_loading_from_env(self):
        """Test that token is loaded from environment"""
        with patch.dict(os.environ, {'WIT_AI_TOKEN': 'env_token_123'}):
            # Reload the app module to pick up new env var
            import importlib
            importlib.reload(app)
            self.assertEqual(app.WIT_AI_TOKEN, 'env_token_123')
            
    def test_api_urls_configured(self):
        """Test that API URLs are properly configured"""
        self.assertIn('synthesize', app.WIT_AI_API_URL)
        self.assertIn('voices', app.WIT_AI_VOICES_URL)
        self.assertIn('v=20240304', app.WIT_AI_API_URL)
        self.assertIn('v=20240304', app.WIT_AI_VOICES_URL)


if __name__ == '__main__':
    unittest.main()
