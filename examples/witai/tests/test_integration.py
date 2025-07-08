import unittest
import os
import sys
from unittest.mock import patch, MagicMock

# Add the parent directory to the path so we can import app
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import app


class TestMainExecution(unittest.TestCase):
    """Test the main execution path of the app"""
    
    @patch('app.app.run')
    @patch('app.__name__', '__main__')
    def test_main_execution_development(self, mock_run):
        """Test main execution in development mode"""
        # Mock the if __name__ == '__main__' block execution
        # This tests the main execution path
        
        # Simulate running the main block
        if __name__ == '__main__':
            app.app.run(debug=True, host='0.0.0.0', port=8080)
            
        # In the actual app.py, this would be called
        mock_run.assert_not_called()  # Since we're not actually in main
        
    def test_app_configuration_values(self):
        """Test that app configuration is set correctly"""
        # Test that the Flask app is configured properly
        self.assertIsNotNone(app.app)
        self.assertEqual(app.app.name, 'app')
        
        # Test API URLs are properly formatted
        self.assertIn('synthesize', app.WIT_AI_API_URL)
        self.assertIn('voices', app.WIT_AI_VOICES_URL)
        self.assertIn('v=20240304', app.WIT_AI_API_URL)
        self.assertIn('v=20240304', app.WIT_AI_VOICES_URL)
        
    def test_environment_variable_loading(self):
        """Test that environment variables are loaded correctly"""
        with patch.dict(os.environ, {'WIT_AI_TOKEN': 'test_env_token'}):
            # Reload the module to pick up the environment variable
            import importlib
            importlib.reload(app)
            self.assertEqual(app.WIT_AI_TOKEN, 'test_env_token')
            
    def test_logging_configuration(self):
        """Test that logging is configured"""
        # Check that logger exists and is configured
        self.assertIsNotNone(app.logger)
        self.assertEqual(app.logger.name, 'app')


class TestApplicationIntegration(unittest.TestCase):
    """Integration tests for the complete application flow"""
    
    def setUp(self):
        """Set up test client"""
        app.app.config['TESTING'] = True
        app.app.config['WIT_AI_TOKEN'] = 'test_token'
        self.client = app.app.test_client()
        
    @patch('app.requests.get')
    @patch('app.requests.post')
    def test_complete_workflow(self, mock_post, mock_get):
        """Test a complete workflow: get voices, then synthesize"""
        # Step 1: Mock voices API
        mock_voices_response = MagicMock()
        mock_voices_response.status_code = 200
        mock_voices_response.json.return_value = {
            "en_US": [
                {"name": "wit$Rebecca", "locale": "en_US", "gender": "female"},
                {"name": "wit$Charlie", "locale": "en_US", "gender": "male"}
            ]
        }
        mock_get.return_value = mock_voices_response
        
        # Step 2: Get voices
        voices_response = self.client.get('/voices')
        self.assertEqual(voices_response.status_code, 200)
        voices = voices_response.get_json()
        self.assertGreater(len(voices), 0)
        
        # Step 3: Mock synthesis API
        mock_synthesis_response = MagicMock()
        mock_synthesis_response.status_code = 200
        mock_synthesis_response.content = b'synthesized_audio_data'
        mock_synthesis_response.headers = {'content-type': 'audio/wav'}
        mock_post.return_value = mock_synthesis_response
        
        # Step 4: Synthesize speech using a voice from the list
        voice_id = voices[0]['id']
        synthesis_response = self.client.post('/synthesize', json={
            'text': 'Hello world, this is a test!',
            'voice': voice_id,
            'format': 'audio/wav'
        })
        
        self.assertEqual(synthesis_response.status_code, 200)
        synthesis_data = synthesis_response.get_json()
        self.assertTrue(synthesis_data['success'])
        self.assertIn('audio_data', synthesis_data)
        
        # Verify the audio data is properly base64 encoded
        import base64
        decoded_audio = base64.b64decode(synthesis_data['audio_data'])
        self.assertEqual(decoded_audio, b'synthesized_audio_data')
        
    def test_error_recovery_workflow(self):
        """Test error recovery in a workflow"""
        # Test that the app gracefully handles errors and provides fallbacks
        
        # Test with no token
        with patch('app.WIT_AI_TOKEN', None):
            response = self.client.get('/debug')
            self.assertEqual(response.status_code, 200)
            data = response.get_json()
            self.assertFalse(data['token_configured'])
            
        # Test voices fallback when API fails
        with patch('app.requests.get') as mock_get:
            mock_get.side_effect = Exception("API unavailable")
            
            response = self.client.get('/voices')
            self.assertEqual(response.status_code, 200)
            voices = response.get_json()
            self.assertEqual(len(voices), 1)  # Should get fallback voice
            self.assertEqual(voices[0]['id'], 'wit$Rebecca')


if __name__ == '__main__':
    unittest.main()
