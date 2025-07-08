import unittest
import json
import base64
from unittest.mock import patch, MagicMock
import sys
import os

# Add the parent directory to the path so we can import app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import app


class TestEdgeCases(unittest.TestCase):
    """Test edge cases and additional scenarios for better coverage"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token'
        self.client = app.app.test_client()
        
    @patch('app.requests.post')
    def test_synthesis_api_error_with_json_response(self, mock_post):
        """Test synthesis API error with JSON error response"""
        mock_response = MagicMock()
        mock_response.status_code = 401
        mock_response.headers = {'content-type': 'application/json'}
        mock_response.json.return_value = {
            "code": "unauthorized",
            "error": "Invalid token"
        }
        mock_post.return_value = mock_response
        
        response = self.client.post('/synthesize', json={
            'text': 'Test error response',
            'voice': 'wit$Rebecca'
        })
        
        self.assertEqual(response.status_code, 401)
        data = response.get_json()
        self.assertIn('Invalid token', data['error'])
        
    @patch('app.requests.post')
    def test_synthesis_api_non_json_error_response(self, mock_post):
        """Test synthesis API error with non-JSON error response"""
        mock_response = MagicMock()
        mock_response.status_code = 500
        mock_response.headers = {'content-type': 'text/plain'}
        mock_response.text = "Internal Server Error"
        mock_post.return_value = mock_response
        
        response = self.client.post('/synthesize', json={
            'text': 'Test error response',
            'voice': 'wit$Rebecca'
        })
        
        self.assertEqual(response.status_code, 500)
        data = response.get_json()
        self.assertIn('Internal Server Error', data['error'])
        
    @patch('app.WIT_AI_TOKEN', None)
    def test_synthesis_without_token(self):
        """Test synthesis when no token is configured"""
        response = self.client.post('/synthesize', json={
            'text': 'Test without token',
            'voice': 'wit$Rebecca'
        })
        
        # Should return 400 due to authentication failure
        self.assertEqual(response.status_code, 400)
        data = response.get_json()
        self.assertIn('error', data)
        
    @patch('app.requests.get')
    def test_voices_api_error_with_json_response(self, mock_get):
        """Test voices API with JSON error response"""
        mock_response = MagicMock()
        mock_response.status_code = 401
        mock_response.headers = {'content-type': 'application/json'}
        mock_response.json.return_value = {
            "error": "Unauthorized access"
        }
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        
        # Should still return 200 with fallback
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertEqual(len(data), 1)  # Fallback voice
        
    @patch('app.requests.get')
    def test_voices_api_json_decode_error(self, mock_get):
        """Test voices API with invalid JSON response"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.headers = {'content-type': 'application/json'}
        mock_response.json.side_effect = ValueError("Invalid JSON")
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        
        # Should return fallback voice
        self.assertEqual(response.status_code, 200)
        data = response.get_json()
        self.assertEqual(len(data), 1)
        self.assertEqual(data[0]['id'], 'wit$Rebecca')
        
    def test_health_check_endpoint(self):
        """Test if we can add a simple health check endpoint"""
        # This tests that the app is running properly
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        
    @patch('app.requests.post')
    @patch('app.requests.get')
    def test_debug_route_full_success(self, mock_get, mock_post):
        """Test debug route with all successful API calls"""
        # Mock voices API
        mock_voices_response = MagicMock()
        mock_voices_response.status_code = 200
        mock_voices_response.json.return_value = {
            "en_US": [{"name": "wit$Rebecca", "locale": "en_US", "gender": "female"}]
        }
        mock_voices_response.headers = {'content-type': 'application/json'}
        mock_get.return_value = mock_voices_response
        
        # Mock synthesis API
        mock_synthesis_response = MagicMock()
        mock_synthesis_response.status_code = 200
        mock_synthesis_response.content = b'test_audio_data'
        mock_synthesis_response.headers = {'content-type': 'audio/wav'}
        mock_post.return_value = mock_synthesis_response
        
        response = self.client.get('/debug')
        self.assertEqual(response.status_code, 200)
        
        data = response.get_json()
        self.assertTrue(data['token_configured'])
        self.assertTrue(data['voices_api_test']['success'])
        self.assertTrue(data['synthesis_api_test']['success'])
        self.assertEqual(data['voices_api_test']['status_code'], 200)
        self.assertEqual(data['synthesis_api_test']['status_code'], 200)
        
    @patch('app.requests.post')
    @patch('app.requests.get')
    def test_debug_route_api_failures(self, mock_get, mock_post):
        """Test debug route when APIs fail"""
        # Mock voices API failure
        mock_get.side_effect = Exception("Network error")
        
        # Mock synthesis API failure  
        mock_post.side_effect = Exception("Network error")
        
        response = self.client.get('/debug')
        self.assertEqual(response.status_code, 200)
        
        data = response.get_json()
        self.assertFalse(data['voices_api_test']['success'])
        self.assertFalse(data['synthesis_api_test']['success'])


class TestSpecialCharacters(unittest.TestCase):
    """Test handling of special characters and unicode"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token'
        self.client = app.app.test_client()
        
    @patch('app.requests.post')
    def test_unicode_text_synthesis(self, mock_post):
        """Test synthesis with unicode characters"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.content = b'audio_data'
        mock_response.headers = {'content-type': 'audio/wav'}
        mock_post.return_value = mock_response
        
        # Test with various unicode characters
        unicode_texts = [
            "Hello 世界",  # Chinese
            "Café naïve",  # French accents
            "Привет мир",  # Cyrillic
            "🚀 Rocket emoji",  # Emoji
            "Special chars: @#$%^&*()"  # Special symbols
        ]
        
        for text in unicode_texts:
            with self.subTest(text=text):
                response = self.client.post('/synthesize', json={
                    'text': text,
                    'voice': 'wit$Rebecca'
                })
                
                self.assertEqual(response.status_code, 200)
                data = response.get_json()
                self.assertTrue(data['success'])
                
    def test_very_long_text_boundary(self):
        """Test text exactly at the 280 character limit"""
        # Text with exactly 280 characters
        text_280 = "A" * 280
        
        with patch('app.requests.post') as mock_post:
            mock_response = MagicMock()
            mock_response.status_code = 200
            mock_response.content = b'audio_data'
            mock_response.headers = {'content-type': 'audio/wav'}
            mock_post.return_value = mock_response
            
            response = self.client.post('/synthesize', json={
                'text': text_280,
                'voice': 'wit$Rebecca'
            })
            
            self.assertEqual(response.status_code, 200)


if __name__ == '__main__':
    unittest.main()
