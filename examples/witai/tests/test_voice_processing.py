import unittest
import base64
from unittest.mock import patch, MagicMock
import sys
import os

# Add the parent directory to the path so we can import app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import app


class TestVoiceProcessing(unittest.TestCase):
    """Test voice processing and formatting logic"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token'
        self.client = app.app.test_client()
        
    @patch('app.requests.get')
    def test_voice_formatting_us_english(self, mock_get):
        """Test formatting of US English voices"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "en_US": [
                {
                    "name": "wit$Rebecca",
                    "locale": "en_US",
                    "gender": "female"
                },
                {
                    "name": "wit$Charlie", 
                    "locale": "en_US",
                    "gender": "male"
                }
            ]
        }
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        voices = response.get_json()
        
        self.assertEqual(len(voices), 2)
        
        # Check Rebecca voice formatting
        rebecca = next(v for v in voices if v['id'] == 'wit$Rebecca')
        self.assertEqual(rebecca['name'], 'Rebecca (female, en_US)')
        
        # Check Charlie voice formatting
        charlie = next(v for v in voices if v['id'] == 'wit$Charlie')
        self.assertEqual(charlie['name'], 'Charlie (male, en_US)')
        
    @patch('app.requests.get')
    def test_voice_formatting_multiple_locales(self, mock_get):
        """Test formatting voices from multiple locales"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "en_US": [
                {"name": "wit$Rebecca", "locale": "en_US", "gender": "female"}
            ],
            "en_CA": [
                {"name": "wit$Rosie", "locale": "en_CA", "gender": "female"}
            ],
            "en_GB": [
                {"name": "wit$Pirate", "locale": "en_GB", "gender": "male"}
            ]
        }
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        voices = response.get_json()
        
        self.assertEqual(len(voices), 3)
        
        # Check sorting (should be alphabetical by display name)
        voice_names = [v['name'] for v in voices]
        self.assertEqual(voice_names, sorted(voice_names))
        
        # Check locale formatting
        pirate = next(v for v in voices if v['id'] == 'wit$Pirate')
        self.assertIn('en_GB', pirate['name'])
        
    @patch('app.requests.get')
    def test_voice_formatting_no_gender(self, mock_get):
        """Test formatting voices without gender information"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = {
            "en_US": [
                {"name": "wit$TestVoice", "locale": "en_US"}  # No gender field
            ]
        }
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        voices = response.get_json()
        
        self.assertEqual(len(voices), 1)
        self.assertEqual(voices[0]['name'], 'TestVoice (en_US)')


class TestAudioProcessing(unittest.TestCase):
    """Test audio data processing and encoding"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token'
        self.client = app.app.test_client()
        
    @patch('app.requests.post')
    def test_audio_base64_encoding(self, mock_post):
        """Test that audio data is properly base64 encoded"""
        # Create test audio data
        test_audio = bytes(range(256))  # 256 bytes of test data
        
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.content = test_audio
        mock_response.headers = {'content-type': 'audio/wav'}
        mock_post.return_value = mock_response
        
        response = self.client.post('/synthesize', json={
            'text': 'Test audio encoding',
            'voice': 'wit$Rebecca'
        })
        
        data = response.get_json()
        self.assertTrue(data['success'])
        
        # Decode the base64 data and verify it matches original
        decoded_audio = base64.b64decode(data['audio_data'])
        self.assertEqual(decoded_audio, test_audio)
        
    @patch('app.requests.post')
    def test_different_audio_formats(self, mock_post):
        """Test handling of different audio formats"""
        test_cases = [
            ('audio/wav', 'audio/wav'),
            ('audio/mpeg', 'audio/mpeg'), 
            ('audio/raw', 'audio/raw')
        ]
        
        for request_format, response_format in test_cases:
            with self.subTest(format=request_format):
                mock_response = MagicMock()
                mock_response.status_code = 200
                mock_response.content = b'test_audio_data'
                mock_response.headers = {'content-type': response_format}
                mock_post.return_value = mock_response
                
                response = self.client.post('/synthesize', json={
                    'text': 'Test format',
                    'voice': 'wit$Rebecca',
                    'format': request_format
                })
                
                data = response.get_json()
                self.assertTrue(data['success'])
                self.assertEqual(data['content_type'], response_format)


class TestErrorHandling(unittest.TestCase):
    """Test comprehensive error handling"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token'
        self.client = app.app.test_client()
        
    @patch('app.requests.post')
    def test_synthesis_timeout_handling(self, mock_post):
        """Test handling of request timeouts"""
        from requests.exceptions import Timeout
        mock_post.side_effect = Timeout("Request timeout")
        
        response = self.client.post('/synthesize', json={
            'text': 'Test timeout',
            'voice': 'wit$Rebecca'
        })
        
        self.assertEqual(response.status_code, 500)
        data = response.get_json()
        self.assertIn('timeout', data['error'].lower())
        
    @patch('app.requests.post')
    def test_synthesis_connection_error(self, mock_post):
        """Test handling of connection errors"""
        from requests.exceptions import ConnectionError
        mock_post.side_effect = ConnectionError("Connection failed")
        
        response = self.client.post('/synthesize', json={
            'text': 'Test connection error',
            'voice': 'wit$Rebecca'
        })
        
        self.assertEqual(response.status_code, 500)
        data = response.get_json()
        self.assertIn('connection', data['error'].lower())
        
    @patch('app.requests.post')
    def test_synthesis_invalid_json_response(self, mock_post):
        """Test handling of invalid JSON in error responses"""
        mock_response = MagicMock()
        mock_response.status_code = 400
        mock_response.headers = {'content-type': 'application/json'}
        mock_response.json.side_effect = ValueError("Invalid JSON")
        mock_response.text = "Invalid JSON response"
        mock_post.return_value = mock_response
        
        response = self.client.post('/synthesize', json={
            'text': 'Test invalid JSON',
            'voice': 'wit$Rebecca'
        })
        
        self.assertEqual(response.status_code, 400)
        data = response.get_json()
        self.assertIn('Invalid JSON response', data['error'])
        
    def test_synthesis_malformed_request(self):
        """Test handling of malformed JSON requests"""
        response = self.client.post('/synthesize', 
                                  data='invalid json{',
                                  content_type='application/json')
        
        # Flask BadRequest exception is caught by general exception handler
        self.assertEqual(response.status_code, 500)
        data = response.get_json()
        self.assertIn('error', data)
        
    @patch('app.requests.get')
    def test_voices_api_invalid_response_structure(self, mock_get):
        """Test handling of unexpected voices API response structure"""
        mock_response = MagicMock()
        mock_response.status_code = 200
        mock_response.json.return_value = "unexpected string response"
        mock_get.return_value = mock_response
        
        response = self.client.get('/voices')
        self.assertEqual(response.status_code, 200)
        
        # Should fall back to default voice
        voices = response.get_json()
        self.assertEqual(len(voices), 1)
        self.assertEqual(voices[0]['id'], 'wit$Rebecca')


class TestInputValidation(unittest.TestCase):
    """Test input validation and sanitization"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token'
        self.client = app.app.test_client()
        
    def test_text_length_boundary_conditions(self):
        """Test text length validation at boundaries"""
        # Test exactly 280 characters (should pass)
        text_280 = "a" * 280
        with patch('app.requests.post') as mock_post:
            mock_response = MagicMock()
            mock_response.status_code = 200
            mock_response.content = b'audio'
            mock_response.headers = {'content-type': 'audio/wav'}
            mock_post.return_value = mock_response
            
            response = self.client.post('/synthesize', json={'text': text_280})
            self.assertEqual(response.status_code, 200)
            
        # Test 281 characters (should fail)
        text_281 = "a" * 281
        response = self.client.post('/synthesize', json={'text': text_281})
        self.assertEqual(response.status_code, 400)
        
    def test_text_whitespace_handling(self):
        """Test handling of whitespace in text input"""
        test_cases = [
            "   text with spaces   ",  # Leading/trailing spaces
            "\t\ntext with tabs and newlines\t\n",  # Tabs and newlines
            "text\nwith\nmultiple\nlines"  # Multiple lines
        ]
        
        for text in test_cases:
            with self.subTest(text=repr(text)):
                with patch('app.requests.post') as mock_post:
                    mock_response = MagicMock()
                    mock_response.status_code = 200
                    mock_response.content = b'audio'
                    mock_response.headers = {'content-type': 'audio/wav'}
                    mock_post.return_value = mock_response
                    
                    response = self.client.post('/synthesize', json={'text': text})
                    
                    # Should succeed and strip whitespace
                    if text.strip():  # If there's actual content after stripping
                        self.assertEqual(response.status_code, 200)
                    else:  # If only whitespace
                        self.assertEqual(response.status_code, 400)
                        
    def test_voice_parameter_validation(self):
        """Test voice parameter handling"""
        with patch('app.requests.post') as mock_post:
            mock_response = MagicMock()
            mock_response.status_code = 200
            mock_response.content = b'audio'
            mock_response.headers = {'content-type': 'audio/wav'}
            mock_post.return_value = mock_response
            
            # Test with valid voice
            response = self.client.post('/synthesize', json={
                'text': 'test',
                'voice': 'wit$Rebecca'
            })
            
            # Check that the voice was passed correctly
            args, kwargs = mock_post.call_args
            self.assertEqual(kwargs['json']['voice'], 'wit$Rebecca')


if __name__ == '__main__':
    unittest.main()
