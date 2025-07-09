import os
import io
import base64
import logging
from flask import Flask, render_template, request, jsonify
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Configuration
WIT_AI_TOKEN = os.getenv('WIT_AI_TOKEN')
WIT_AI_API_URL = 'https://api.wit.ai/synthesize?v=20240304'
WIT_AI_VOICES_URL = 'https://api.wit.ai/voices?v=20240304'

logger.info(f"Starting app with token: {'***' + WIT_AI_TOKEN[-4:] if WIT_AI_TOKEN else 'None'}")

@app.route('/')
def index():
    """Serve the main page"""
    return render_template('index.html')

@app.route('/synthesize', methods=['POST'])
def synthesize_speech():
    """Synthesize speech from text using Wit.ai API"""
    try:
        logger.info("Received synthesize request")
        data = request.json
        logger.info(f"Request data: {data}")
        
        text = data.get('text', '').strip()
        voice = data.get('voice', 'wit$Rebecca')
        audio_format = data.get('format', 'audio/wav')
        
        logger.info(f"Processing: text='{text[:50]}...', voice={voice}, format={audio_format}")
        
        if not text:
            logger.warning("Empty text provided")
            return jsonify({'error': 'Text is required'}), 400
        
        if len(text) > 280:
            logger.warning(f"Text too long: {len(text)} characters")
            return jsonify({'error': 'Text must be 280 characters or less'}), 400
        
        # Prepare headers
        headers = {
            'Authorization': f'Bearer {WIT_AI_TOKEN}',
            'Content-Type': 'application/json',
            'Accept': audio_format
        }
        logger.info(f"Request headers: {dict(headers)}")
        
        # Prepare payload
        payload = {
            'q': text,
            'voice': voice
        }
        logger.info(f"Request payload: {payload}")
        
        # Make request to Wit.ai
        logger.info(f"Making request to: {WIT_AI_API_URL}")
        response = requests.post(WIT_AI_API_URL, headers=headers, json=payload, timeout=30)
        
        logger.info(f"Response status: {response.status_code}")
        logger.info(f"Response headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            # Check if response is audio
            content_type = response.headers.get('content-type', '')
            logger.info(f"Response content-type: {content_type}")
            logger.info(f"Response content length: {len(response.content)} bytes")
            
            if content_type.startswith('audio/'):
                # Encode audio data as base64 for JSON response
                audio_base64 = base64.b64encode(response.content).decode('utf-8')
                logger.info(f"Successfully generated audio, base64 length: {len(audio_base64)}")
                return jsonify({
                    'success': True,
                    'audio_data': audio_base64,
                    'content_type': content_type
                })
            else:
                # Response is likely an error in JSON format
                logger.error(f"Unexpected content-type: {content_type}")
                logger.error(f"Response text: {response.text}")
                try:
                    error_data = response.json()
                    logger.error(f"Wit.ai error: {error_data}")
                    return jsonify({'error': error_data.get('error', 'Unknown error from Wit.ai')}), 400
                except Exception as json_error:
                    logger.error(f"Failed to parse error response as JSON: {json_error}")
                    return jsonify({'error': f'Invalid response from Wit.ai: {response.text}'}), 500
        else:
            logger.error(f"API request failed with status {response.status_code}")
            logger.error(f"Response text: {response.text}")
            
            # Try to parse error response
            try:
                error_data = response.json()
                error_msg = error_data.get('error', f'API request failed with status {response.status_code}')
                logger.error(f"Parsed error: {error_msg}")
                return jsonify({'error': error_msg}), response.status_code
            except:
                logger.error("Failed to parse error response")
                return jsonify({'error': f'API request failed with status {response.status_code}: {response.text}'}), response.status_code
            
    except requests.exceptions.Timeout as e:
        logger.error(f"Request timeout: {e}")
        return jsonify({'error': 'Request timeout - Wit.ai API took too long to respond'}), 500
    except requests.exceptions.ConnectionError as e:
        logger.error(f"Connection error: {e}")
        return jsonify({'error': 'Connection error - Unable to reach Wit.ai API'}), 500
    except requests.exceptions.RequestException as e:
        logger.error(f"Request exception: {e}")
        return jsonify({'error': f'Request error: {str(e)}'}), 500
    except Exception as e:
        logger.error(f"Unexpected server error: {e}", exc_info=True)
        return jsonify({'error': f'Server error: {str(e)}'}), 500

@app.route('/voices')
def get_voices():
    """Get available voices from Wit.ai API"""
    logger.info("Voices endpoint called - fetching from Wit.ai API")
    
    try:
        headers = {
            'Authorization': f'Bearer {WIT_AI_TOKEN}',
        }
        
        logger.info(f"Making request to: {WIT_AI_VOICES_URL}")
        response = requests.get(WIT_AI_VOICES_URL, headers=headers, timeout=10)
        
        logger.info(f"Voices API response status: {response.status_code}")
        logger.info(f"Voices API response headers: {dict(response.headers)}")
        
        if response.status_code == 200:
            voices_data = response.json()
            logger.info(f"Raw voices response contains {len(voices_data)} locales")
            
            # Format the voices for our frontend
            formatted_voices = []
            
            # The response is a dict with locale keys (en_US, en_CA, en_GB)
            if isinstance(voices_data, dict):
                logger.info(f"Processing voices_data as dict with keys: {list(voices_data.keys())}")
                for locale, voices_list in voices_data.items():
                    logger.info(f"Processing locale {locale}, voices_list type: {type(voices_list)}, length: {len(voices_list) if isinstance(voices_list, list) else 'N/A'}")
                    if isinstance(voices_list, list):
                        for i, voice in enumerate(voices_list):
                            logger.info(f"Processing voice {i}: {voice.get('name', 'NO_NAME')} - type: {type(voice)}")
                            if isinstance(voice, dict) and 'name' in voice:
                                voice_name = voice['name']
                                # Create display name with locale and gender info
                                display_name = voice_name.replace('wit$', '')
                                if 'gender' in voice:
                                    display_name += f" ({voice['gender']}, {locale})"
                                else:
                                    display_name += f" ({locale})"
                                    
                                formatted_voices.append({
                                    'id': voice_name,
                                    'name': display_name
                                })
                                logger.info(f"Added voice: {voice_name} -> {display_name}")
            else:
                logger.error(f"voices_data is not a dict, it's: {type(voices_data)}")
            
            logger.info(f"Total formatted_voices before sorting: {len(formatted_voices)}")
            
            # Sort voices by name for better UX
            formatted_voices.sort(key=lambda x: x['name'])
            
            # If we couldn't parse any voices, fall back to Rebecca
            if not formatted_voices:
                logger.warning("No voices found in API response, falling back to default")
                formatted_voices = [{'id': 'wit$Rebecca', 'name': 'Rebecca (Default)'}]
            
            logger.info(f"Formatted {len(formatted_voices)} voices: {[v['id'] for v in formatted_voices[:5]]}{'...' if len(formatted_voices) > 5 else ''}")
            return jsonify(formatted_voices)
            
        else:
            # API request failed
            logger.error(f"Voices API failed with status {response.status_code}")
            logger.error(f"Response text: {response.text}")
            
            # Fall back to default voice
            logger.info("Falling back to default voice due to API error")
            return jsonify([{'id': 'wit$Rebecca', 'name': 'Rebecca (Default)'}])
            
    except requests.exceptions.Timeout as e:
        logger.error(f"Voices API timeout: {e}")
        return jsonify([{'id': 'wit$Rebecca', 'name': 'Rebecca (Default)'}])
    except requests.exceptions.RequestException as e:
        logger.error(f"Voices API request error: {e}")
        return jsonify([{'id': 'wit$Rebecca', 'name': 'Rebecca (Default)'}])
    except Exception as e:
        logger.error(f"Error fetching voices: {e}", exc_info=True)
        # Fall back to default voice
        return jsonify([{'id': 'wit$Rebecca', 'name': 'Rebecca (Default)'}])

@app.route('/debug')
def debug_info():
    """Debug endpoint to check configuration and API connectivity"""
    debug_data = {
        'token_configured': WIT_AI_TOKEN is not None,
        'token_length': len(WIT_AI_TOKEN) if WIT_AI_TOKEN else 0,
        'token_preview': f"***{WIT_AI_TOKEN[-4:]}" if WIT_AI_TOKEN and len(WIT_AI_TOKEN) > 4 else "Not set",
        'api_url': WIT_AI_API_URL,
        'voices_api_url': WIT_AI_VOICES_URL,
        'environment_vars': {
            'WIT_AI_TOKEN': 'SET' if os.getenv('WIT_AI_TOKEN') else 'NOT SET',
            'LOG_LEVEL': os.getenv('LOG_LEVEL', 'Not set')
        }
    }
    
    # Test Voices API
    if WIT_AI_TOKEN:
        try:
            voices_headers = {
                'Authorization': f'Bearer {WIT_AI_TOKEN}',
            }
            
            logger.info("Testing Voices API...")
            voices_response = requests.get(WIT_AI_VOICES_URL, headers=voices_headers, timeout=10)
            
            debug_data['voices_api_test'] = {
                'status_code': voices_response.status_code,
                'headers': dict(voices_response.headers),
                'success': voices_response.status_code == 200
            }
            
            if voices_response.status_code == 200:
                try:
                    voices_data = voices_response.json()
                    debug_data['voices_api_test']['response_data'] = voices_data
                    debug_data['voices_api_test']['response_type'] = type(voices_data).__name__
                except:
                    debug_data['voices_api_test']['response_data'] = voices_response.text
            else:
                debug_data['voices_api_test']['error_response'] = voices_response.text
                
        except Exception as e:
            debug_data['voices_api_test'] = {
                'error': str(e),
                'success': False
            }
    
        # Test synthesis with Rebecca voice
        try:
            test_headers = {
                'Authorization': f'Bearer {WIT_AI_TOKEN}',
                'Content-Type': 'application/json',
                'Accept': 'audio/wav'
            }
            test_payload = {
                'q': 'test',
                'voice': 'wit$Rebecca'
            }
            
            logger.info("Testing synthesis API...")
            test_response = requests.post(WIT_AI_API_URL, headers=test_headers, json=test_payload, timeout=10)
            
            debug_data['synthesis_api_test'] = {
                'status_code': test_response.status_code,
                'content_type': test_response.headers.get('content-type', ''),
                'content_length': len(test_response.content),
                'success': test_response.status_code == 200 and test_response.headers.get('content-type', '').startswith('audio/')
            }
            
            if test_response.status_code != 200:
                try:
                    debug_data['synthesis_api_test']['error_response'] = test_response.json()
                except:
                    debug_data['synthesis_api_test']['error_response'] = test_response.text
            
        except Exception as e:
            debug_data['synthesis_api_test'] = {
                'error': str(e),
                'success': False
            }
    
    return jsonify(debug_data)

if __name__ == '__main__':
    if not WIT_AI_TOKEN:
        print("Error: WIT_AI_TOKEN not found in environment variables")
        print("Please check your .env file")
        exit(1)

    # Use production-ready WSGI server if available
    try:
        import gunicorn  # noqa: F401
        print("Running with Gunicorn is recommended for production.")
    except ImportError:
        print("Warning: Gunicorn not installed. For production, run with: gunicorn -w 4 -b 0.0.0.0:8080 app:app")

    # Only use Flask's built-in server for development
    app.run(debug=False, host='0.0.0.0', port=8080)
