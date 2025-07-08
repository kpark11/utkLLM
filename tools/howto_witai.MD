# Wit.ai Natural Language Processing Tutorial

Wit.ai is Facebook's natural language processing platform that allows you to build conversational interfaces and voice-enabled applications. This tutorial covers integration with Wit.ai for speech recognition, natural language understanding, and text-to-speech capabilities.

## Table of Contents
1. [What is Wit.ai](#what-is-witai)
2. [Setup and Configuration](#setup-and-configuration)
3. [Basic Integration](#basic-integration)
4. [Speech Recognition](#speech-recognition)
5. [Natural Language Understanding](#natural-language-understanding)
6. [Text-to-Speech Integration](#text-to-speech-integration)
7. [Complete Demo Application](#complete-demo-application)
8. [Advanced Features](#advanced-features)
9. [Best Practices](#best-practices)
10. [Troubleshooting](#troubleshooting)

---

## What is Wit.ai

Wit.ai provides:
- **Natural Language Understanding (NLU)** - Extract meaning from text and speech
- **Intent Recognition** - Understand what users want to do
- **Entity Extraction** - Identify key information like dates, names, locations
- **Contextual Conversations** - Maintain conversation state
- **Multiple Languages** - Support for 50+ languages

### Key Concepts
- **Intents**: What the user wants to do (e.g., "book_flight", "get_weather")
- **Entities**: Important data points (e.g., dates, locations, names)
- **Traits**: Characteristics of the input (e.g., sentiment, politeness)
- **Context**: Conversation state and memory

---

## Setup and Configuration

### 1. Create Wit.ai Account and App

1. Go to [wit.ai](https://wit.ai/)
2. Sign up with Facebook or GitHub
3. Create a new app
4. Note your Server Access Token

### 2. Install Required Python Packages

```bash
# Core packages
pip install wit requests

# For speech capabilities
pip install speechrecognition pyttsx3 pyaudio

# For advanced features
pip install numpy scipy matplotlib

# For web interface (optional)
pip install flask socketio

# On macOS, you might need:
# brew install portaudio
# On Ubuntu/Debian:
# sudo apt-get install portaudio19-dev python3-pyaudio
```

### 3. Environment Setup

Create a `.env` file:
```bash
WIT_AI_TOKEN=your_server_access_token_here
```

---

## Basic Integration

### Simple Wit.ai Client

```python
import os
import requests
import json
from typing import Dict, Any, Optional

class WitAIClient:
    def __init__(self, access_token: str):
        self.access_token = access_token
        self.base_url = "https://api.wit.ai"
        self.headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json'
        }
    
    def message(self, text: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Send text message to Wit.ai for NLU processing"""
        url = f"{self.base_url}/message"
        params = {'q': text}
        
        if context:
            params['context'] = json.dumps(context)
        
        try:
            response = requests.get(url, headers=self.headers, params=params)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            print(f"Error calling Wit.ai: {e}")
            return {}
    
    def speech(self, audio_file_path: str) -> Dict[str, Any]:
        """Send audio file to Wit.ai for speech recognition"""
        url = f"{self.base_url}/speech"
        headers = {
            'Authorization': f'Bearer {self.access_token}',
            'Content-Type': 'audio/wav'
        }
        
        try:
            with open(audio_file_path, 'rb') as audio_file:
                response = requests.post(url, headers=headers, data=audio_file)
                response.raise_for_status()
                return response.json()
        except (requests.exceptions.RequestException, FileNotFoundError) as e:
            print(f"Error with speech API: {e}")
            return {}

# Usage example
def basic_example():
    # Load token from environment
    token = os.getenv('WIT_AI_TOKEN')
    if not token:
        print("Please set WIT_AI_TOKEN environment variable")
        return
    
    client = WitAIClient(token)
    
    # Test text understanding
    result = client.message("What's the weather like in San Francisco?")
    print("Wit.ai Response:")
    print(json.dumps(result, indent=2))
    
    # Extract intent and entities
    if 'intents' in result and result['intents']:
        intent = result['intents'][0]['name']
        confidence = result['intents'][0]['confidence']
        print(f"Intent: {intent} (confidence: {confidence:.2f})")
    
    if 'entities' in result:
        for entity_type, entities in result['entities'].items():
            for entity in entities:
                print(f"Entity: {entity_type} = {entity['value']}")

if __name__ == "__main__":
    basic_example()
```

---

## Speech Recognition

### Real-time Speech Recognition

```python
import speech_recognition as sr
import threading
import queue
import time
from typing import Callable, Optional

class SpeechRecognizer:
    def __init__(self, wit_client: WitAIClient):
        self.wit_client = wit_client
        self.recognizer = sr.Recognizer()
        self.microphone = sr.Microphone()
        self.audio_queue = queue.Queue()
        self.is_listening = False
        
        # Calibrate for ambient noise
        print("Calibrating microphone for ambient noise...")
        with self.microphone as source:
            self.recognizer.adjust_for_ambient_noise(source)
        print("Calibration complete!")
    
    def listen_continuously(self, callback: Callable[[str], None]):
        """Start continuous listening in background thread"""
        def audio_callback(recognizer, audio):
            # Put audio data in queue for processing
            self.audio_queue.put(audio)
        
        # Start background listening
        self.stop_listening = self.recognizer.listen_in_background(
            self.microphone, audio_callback, phrase_time_limit=5
        )
        
        self.is_listening = True
        
        # Process audio in separate thread
        processing_thread = threading.Thread(
            target=self._process_audio_queue, 
            args=(callback,)
        )
        processing_thread.daemon = True
        processing_thread.start()
        
        print("Listening... (Press Ctrl+C to stop)")
    
    def _process_audio_queue(self, callback: Callable[[str], None]):
        """Process audio data from queue"""
        while self.is_listening:
            try:
                # Get audio from queue (timeout to check if still listening)
                audio = self.audio_queue.get(timeout=1)
                
                # Try to recognize speech
                try:
                    # First try with Google (faster for real-time)
                    text = self.recognizer.recognize_google(audio)
                    print(f"Recognized: {text}")
                    callback(text)
                    
                except sr.UnknownValueError:
                    print("Could not understand audio")
                except sr.RequestException as e:
                    print(f"Recognition error: {e}")
                    
            except queue.Empty:
                continue  # Continue if no audio in queue
    
    def stop_listening(self):
        """Stop continuous listening"""
        if hasattr(self, 'stop_listening') and self.stop_listening:
            self.stop_listening(wait_for_stop=False)
        self.is_listening = False
    
    def recognize_once(self) -> Optional[str]:
        """Recognize speech from one phrase"""
        try:
            print("Listening for speech...")
            with self.microphone as source:
                audio = self.recognizer.listen(source, timeout=5, phrase_time_limit=10)
            
            print("Processing speech...")
            text = self.recognizer.recognize_google(audio)
            print(f"Recognized: {text}")
            return text
            
        except sr.WaitTimeoutError:
            print("No speech detected within timeout")
            return None
        except sr.UnknownValueError:
            print("Could not understand the audio")
            return None
        except sr.RequestException as e:
            print(f"Recognition service error: {e}")
            return None

# Example usage
def speech_recognition_demo():
    token = os.getenv('WIT_AI_TOKEN')
    wit_client = WitAIClient(token)
    speech_recognizer = SpeechRecognizer(wit_client)
    
    def process_speech(text: str):
        """Process recognized speech with Wit.ai"""
        print(f"Processing: {text}")
        result = wit_client.message(text)
        
        # Extract and display results
        if 'intents' in result and result['intents']:
            intent = result['intents'][0]['name']
            confidence = result['intents'][0]['confidence']
            print(f"Intent: {intent} (confidence: {confidence:.2f})")
        
        # Handle specific intents
        handle_intent(result)
    
    def handle_intent(result: Dict[str, Any]):
        """Handle different intents"""
        if not result.get('intents'):
            print("No intent recognized")
            return
        
        intent = result['intents'][0]['name']
        entities = result.get('entities', {})
        
        if intent == 'get_weather':
            location = "your location"
            if 'wit$location:location' in entities:
                location = entities['wit$location:location'][0]['value']
            print(f"Getting weather for {location}...")
            
        elif intent == 'set_reminder':
            print("Setting a reminder...")
            
        elif intent == 'play_music':
            print("Playing music...")
            
        else:
            print(f"Intent '{intent}' not yet implemented")
    
    try:
        # Option 1: Continuous listening
        speech_recognizer.listen_continuously(process_speech)
        
        # Keep the main thread alive
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        print("\nStopping speech recognition...")
        speech_recognizer.stop_listening()

if __name__ == "__main__":
    speech_recognition_demo()
```

---

## Text-to-Speech Integration

### Text-to-Speech with Multiple Engines

```python
import pyttsx3
import threading
from typing import Optional, Dict, Any
import tempfile
import os

class TextToSpeech:
    def __init__(self):
        self.engine = pyttsx3.init()
        self.setup_voice()
    
    def setup_voice(self):
        """Configure voice settings"""
        voices = self.engine.getProperty('voices')
        
        # Try to find a good voice
        preferred_voice = None
        for voice in voices:
            if 'english' in voice.name.lower() or 'en_' in voice.id.lower():
                preferred_voice = voice.id
                break
        
        if preferred_voice:
            self.engine.setProperty('voice', preferred_voice)
        
        # Set speech rate and volume
        self.engine.setProperty('rate', 180)  # Speed of speech
        self.engine.setProperty('volume', 0.9)  # Volume level (0.0 to 1.0)
    
    def speak(self, text: str, async_mode: bool = True):
        """Convert text to speech"""
        if async_mode:
            # Speak in background thread
            thread = threading.Thread(target=self._speak_sync, args=(text,))
            thread.daemon = True
            thread.start()
        else:
            self._speak_sync(text)
    
    def _speak_sync(self, text: str):
        """Synchronous speech"""
        self.engine.say(text)
        self.engine.runAndWait()
    
    def get_available_voices(self) -> list:
        """Get list of available voices"""
        voices = self.engine.getProperty('voices')
        return [(voice.id, voice.name) for voice in voices]
    
    def set_voice(self, voice_id: str):
        """Set specific voice by ID"""
        self.engine.setProperty('voice', voice_id)
    
    def set_rate(self, rate: int):
        """Set speech rate (words per minute)"""
        self.engine.setProperty('rate', rate)
    
    def set_volume(self, volume: float):
        """Set volume (0.0 to 1.0)"""
        self.engine.setProperty('volume', volume)

# Enhanced TTS with SSML support (for more natural speech)
class AdvancedTTS(TextToSpeech):
    def __init__(self):
        super().__init__()
        self.emotion_settings = {
            'happy': {'rate': 200, 'volume': 0.9},
            'sad': {'rate': 140, 'volume': 0.7},
            'excited': {'rate': 220, 'volume': 1.0},
            'calm': {'rate': 160, 'volume': 0.8},
            'default': {'rate': 180, 'volume': 0.9}
        }
    
    def speak_with_emotion(self, text: str, emotion: str = 'default', async_mode: bool = True):
        """Speak with emotional context"""
        settings = self.emotion_settings.get(emotion, self.emotion_settings['default'])
        
        # Temporarily change settings
        original_rate = self.engine.getProperty('rate')
        original_volume = self.engine.getProperty('volume')
        
        self.engine.setProperty('rate', settings['rate'])
        self.engine.setProperty('volume', settings['volume'])
        
        # Speak
        self.speak(text, async_mode)
        
        # Restore original settings
        self.engine.setProperty('rate', original_rate)
        self.engine.setProperty('volume', original_volume)
    
    def speak_response(self, wit_result: Dict[str, Any], default_text: str = "I didn't understand that."):
        """Generate and speak appropriate response based on Wit.ai result"""
        if not wit_result.get('intents'):
            self.speak(default_text)
            return
        
        intent = wit_result['intents'][0]['name']
        confidence = wit_result['intents'][0]['confidence']
        entities = wit_result.get('entities', {})
        
        response_text = self._generate_response(intent, entities, confidence)
        
        # Choose emotion based on intent
        emotion = self._get_emotion_for_intent(intent)
        self.speak_with_emotion(response_text, emotion)
    
    def _generate_response(self, intent: str, entities: Dict, confidence: float) -> str:
        """Generate appropriate response text"""
        if confidence < 0.5:
            return "I'm not sure I understood that correctly. Could you please repeat?"
        
        if intent == 'greetings':
            return "Hello! How can I help you today?"
        
        elif intent == 'get_weather':
            location = "your location"
            if 'wit$location:location' in entities:
                location = entities['wit$location:location'][0]['value']
            return f"Let me check the weather for {location}. One moment please."
        
        elif intent == 'set_reminder':
            return "I'll set that reminder for you."
        
        elif intent == 'play_music':
            return "Starting music playback now."
        
        elif intent == 'goodbye':
            return "Goodbye! Have a great day!"
        
        else:
            return f"I understand you want to {intent.replace('_', ' ')}, but I haven't learned how to do that yet."
    
    def _get_emotion_for_intent(self, intent: str) -> str:
        """Get appropriate emotion for intent"""
        emotion_map = {
            'greetings': 'happy',
            'goodbye': 'calm',
            'get_weather': 'default',
            'play_music': 'excited',
            'set_reminder': 'default',
            'help': 'calm'
        }
        return emotion_map.get(intent, 'default')

# Example usage
def tts_demo():
    tts = AdvancedTTS()
    
    # List available voices
    print("Available voices:")
    for voice_id, name in tts.get_available_voices():
        print(f"  {voice_id}: {name}")
    
    # Test different emotions
    emotions = ['happy', 'sad', 'excited', 'calm']
    
    for emotion in emotions:
        print(f"Speaking with {emotion} emotion...")
        tts.speak_with_emotion(f"This is how I sound when I'm {emotion}!", emotion, async_mode=False)
        time.sleep(1)
    
    # Test response generation
    mock_wit_result = {
        'intents': [{'name': 'get_weather', 'confidence': 0.95}],
        'entities': {
            'wit$location:location': [{'value': 'San Francisco'}]
        }
    }
    
    print("Generated response:")
    tts.speak_response(mock_wit_result)

if __name__ == "__main__":
    tts_demo()
```

---

## Complete Demo Application

### Voice Assistant with Wit.ai Integration

```python
import os
import json
import time
import threading
from typing import Dict, Any, Optional
from datetime import datetime
import queue

# Import our custom classes
from wit_client import WitAIClient
from speech_recognition_module import SpeechRecognizer
from tts_module import AdvancedTTS

class VoiceAssistant:
    def __init__(self, wit_token: str):
        self.wit_client = WitAIClient(wit_token)
        self.speech_recognizer = SpeechRecognizer(self.wit_client)
        self.tts = AdvancedTTS()
        self.conversation_context = {}
        self.is_active = False
        self.wake_words = ['hey assistant', 'hello assistant', 'assistant']
        
        # Initialize conversation history
        self.conversation_history = []
        
        print("Voice Assistant initialized!")
        self.tts.speak("Hello! I'm your voice assistant. How can I help you today?")
    
    def start(self):
        """Start the voice assistant"""
        self.is_active = True
        print("Voice Assistant is now active!")
        print("Say 'hey assistant' to wake me up, or 'goodbye' to exit.")
        
        def process_speech(text: str):
            self._handle_speech_input(text.lower())
        
        try:
            self.speech_recognizer.listen_continuously(process_speech)
            
            # Keep main thread alive
            while self.is_active:
                time.sleep(1)
                
        except KeyboardInterrupt:
            self.stop()
    
    def stop(self):
        """Stop the voice assistant"""
        print("\nShutting down voice assistant...")
        self.is_active = False
        self.speech_recognizer.stop_listening()
        self.tts.speak("Goodbye!")
    
    def _handle_speech_input(self, text: str):
        """Process speech input"""
        # Add to conversation history
        self.conversation_history.append({
            'timestamp': datetime.now(),
            'user_input': text,
            'type': 'user'
        })
        
        # Check for wake words
        if any(wake_word in text for wake_word in self.wake_words):
            self.tts.speak("Yes, I'm listening!")
            return
        
        # Check for exit commands
        if any(word in text for word in ['goodbye', 'exit', 'quit', 'stop']):
            self.stop()
            return
        
        # Process with Wit.ai
        self._process_with_wit(text)
    
    def _process_with_wit(self, text: str):
        """Process text with Wit.ai NLU"""
        print(f"Processing: {text}")
        
        # Add conversation context
        context = self._build_context()
        
        # Get Wit.ai response
        wit_result = self.wit_client.message(text, context)
        
        # Add to conversation history
        self.conversation_history.append({
            'timestamp': datetime.now(),
            'wit_response': wit_result,
            'type': 'wit_response'
        })
        
        # Handle the intent
        response = self._handle_intent(wit_result)
        
        # Speak response
        if response:
            self.tts.speak_with_emotion(response['text'], response.get('emotion', 'default'))
            
            # Add to conversation history
            self.conversation_history.append({
                'timestamp': datetime.now(),
                'assistant_response': response['text'],
                'type': 'assistant'
            })
    
    def _build_context(self) -> Dict[str, Any]:
        """Build conversation context for Wit.ai"""
        context = self.conversation_context.copy()
        
        # Add recent conversation history
        recent_intents = []
        for entry in self.conversation_history[-5:]:  # Last 5 interactions
            if entry['type'] == 'wit_response' and entry.get('wit_response', {}).get('intents'):
                recent_intents.append(entry['wit_response']['intents'][0]['name'])
        
        if recent_intents:
            context['recent_intents'] = recent_intents
        
        context['timestamp'] = datetime.now().isoformat()
        return context
    
    def _handle_intent(self, wit_result: Dict[str, Any]) -> Optional[Dict[str, str]]:
        """Handle different intents and generate responses"""
        if not wit_result.get('intents'):
            return {
                'text': "I didn't quite understand that. Could you please rephrase?",
                'emotion': 'default'
            }
        
        intent = wit_result['intents'][0]['name']
        confidence = wit_result['intents'][0]['confidence']
        entities = wit_result.get('entities', {})
        
        print(f"Intent: {intent} (confidence: {confidence:.2f})")
        
        # Low confidence handling
        if confidence < 0.6:
            return {
                'text': "I'm not entirely sure what you meant. Could you try saying it differently?",
                'emotion': 'default'
            }
        
        # Handle specific intents
        return self._execute_intent(intent, entities, confidence)
    
    def _execute_intent(self, intent: str, entities: Dict, confidence: float) -> Dict[str, str]:
        """Execute specific intent actions"""
        
        if intent == 'greetings':
            responses = [
                "Hello! Great to see you!",
                "Hi there! How can I assist you today?",
                "Hello! What would you like to do?"
            ]
            import random
            return {
                'text': random.choice(responses),
                'emotion': 'happy'
            }
        
        elif intent == 'get_weather':
            location = self._extract_location(entities)
            return self._handle_weather_request(location)
        
        elif intent == 'set_reminder':
            return self._handle_reminder(entities)
        
        elif intent == 'play_music':
            return self._handle_music_request(entities)
        
        elif intent == 'get_time':
            current_time = datetime.now().strftime("%I:%M %p")
            return {
                'text': f"The current time is {current_time}",
                'emotion': 'default'
            }
        
        elif intent == 'tell_joke':
            return self._tell_joke()
        
        elif intent == 'help':
            return {
                'text': "I can help you with weather, setting reminders, playing music, telling the time, or just having a conversation. What would you like to do?",
                'emotion': 'calm'
            }
        
        else:
            return {
                'text': f"I understand you want to {intent.replace('_', ' ')}, but I'm still learning how to do that. Is there something else I can help you with?",
                'emotion': 'default'
            }
    
    def _extract_location(self, entities: Dict) -> str:
        """Extract location from entities"""
        if 'wit$location:location' in entities:
            return entities['wit$location:location'][0]['value']
        return "your current location"
    
    def _handle_weather_request(self, location: str) -> Dict[str, str]:
        """Handle weather requests"""
        # In a real implementation, you'd call a weather API
        return {
            'text': f"I'd love to check the weather for {location}, but I need to be connected to a weather service first. This is something my developer is working on!",
            'emotion': 'default'
        }
    
    def _handle_reminder(self, entities: Dict) -> Dict[str, str]:
        """Handle reminder setting"""
        # Extract reminder details from entities
        reminder_text = "something"
        if 'wit$reminder:reminder' in entities:
            reminder_text = entities['wit$reminder:reminder'][0]['value']
        
        # In a real implementation, you'd save this to a database or calendar
        return {
            'text': f"I'll remind you about {reminder_text}. Unfortunately, I can't actually save reminders yet, but I've noted that you wanted to be reminded!",
            'emotion': 'default'
        }
    
    def _handle_music_request(self, entities: Dict) -> Dict[str, str]:
        """Handle music playback requests"""
        # In a real implementation, you'd integrate with Spotify, Apple Music, etc.
        return {
            'text': "I'd love to play some music for you! I'm still working on connecting to music services, but I hope to have that feature soon.",
            'emotion': 'excited'
        }
    
    def _tell_joke(self) -> Dict[str, str]:
        """Tell a random joke"""
        jokes = [
            "Why don't scientists trust atoms? Because they make up everything!",
            "I told my wife she was drawing her eyebrows too high. She looked surprised!",
            "Why did the scarecrow win an award? He was outstanding in his field!",
            "I'm reading a book about anti-gravity. It's impossible to put down!",
            "What do you call a fake noodle? An impasta!"
        ]
        import random
        return {
            'text': random.choice(jokes),
            'emotion': 'happy'
        }
    
    def get_conversation_summary(self) -> str:
        """Get a summary of the conversation"""
        summary = f"Conversation Summary ({len(self.conversation_history)} interactions):\n"
        
        for entry in self.conversation_history[-10:]:  # Last 10 interactions
            timestamp = entry['timestamp'].strftime("%H:%M:%S")
            
            if entry['type'] == 'user':
                summary += f"[{timestamp}] User: {entry['user_input']}\n"
            elif entry['type'] == 'assistant':
                summary += f"[{timestamp}] Assistant: {entry['assistant_response']}\n"
        
        return summary

# Main application
def main():
    """Main application entry point"""
    # Load Wit.ai token
    wit_token = os.getenv('WIT_AI_TOKEN')
    if not wit_token:
        print("Error: Please set WIT_AI_TOKEN environment variable")
        print("You can get your token from https://wit.ai/")
        return
    
    # Create and start voice assistant
    assistant = VoiceAssistant(wit_token)
    
    try:
        assistant.start()
    except KeyboardInterrupt:
        assistant.stop()
    finally:
        # Print conversation summary
        print("\n" + "="*50)
        print(assistant.get_conversation_summary())

if __name__ == "__main__":
    main()
```

### Setup Script for the Demo

```python
# setup_voice_assistant.py
import os
import subprocess
import sys

def install_requirements():
    """Install required packages"""
    requirements = [
        'wit',
        'requests',
        'speechrecognition',
        'pyttsx3',
        'pyaudio',
        'python-dotenv'
    ]
    
    print("Installing required packages...")
    for package in requirements:
        try:
            subprocess.check_call([sys.executable, '-m', 'pip', 'install', package])
            print(f"✓ {package} installed successfully")
        except subprocess.CalledProcessError:
            print(f"✗ Failed to install {package}")
            if package == 'pyaudio':
                print("Note: pyaudio might require additional system dependencies:")
                print("  macOS: brew install portaudio")
                print("  Ubuntu: sudo apt-get install portaudio19-dev python3-pyaudio")

def create_env_file():
    """Create .env file template"""
    env_content = """# Wit.ai Configuration
WIT_AI_TOKEN=your_server_access_token_here

# Get your token from:
# 1. Go to https://wit.ai/
# 2. Create a new app or select existing one
# 3. Go to Settings -> API Details
# 4. Copy the "Server Access Token"
"""
    
    if not os.path.exists('.env'):
        with open('.env', 'w') as f:
            f.write(env_content)
        print("✓ Created .env file template")
        print("Please edit .env file and add your Wit.ai token")
    else:
        print("✓ .env file already exists")

def create_project_structure():
    """Create project files"""
    files = {
        'wit_client.py': '''# Copy the WitAIClient class from the tutorial''',
        'speech_recognition_module.py': '''# Copy the SpeechRecognizer class from the tutorial''',
        'tts_module.py': '''# Copy the AdvancedTTS class from the tutorial''',
        'voice_assistant.py': '''# Copy the VoiceAssistant class from the tutorial''',
        'README.md': '''# Voice Assistant with Wit.ai

## Setup
1. Run `python setup_voice_assistant.py`
2. Edit `.env` file with your Wit.ai token
3. Run `python voice_assistant.py`

## Features
- Speech recognition
- Natural language understanding with Wit.ai
- Text-to-speech responses
- Contextual conversations
'''
    }
    
    for filename, content in files.items():
        if not os.path.exists(filename):
            with open(filename, 'w') as f:
                f.write(content)
            print(f"✓ Created {filename}")

def main():
    print("Setting up Voice Assistant with Wit.ai...")
    print("="*50)
    
    install_requirements()
    print()
    create_env_file()
    print()
    create_project_structure()
    
    print("\n" + "="*50)
    print("Setup complete!")
    print("\nNext steps:")
    print("1. Edit .env file and add your Wit.ai token")
    print("2. Copy the class implementations from the tutorial")
    print("3. Run: python voice_assistant.py")
    print("\nGet your Wit.ai token from: https://wit.ai/")

if __name__ == "__main__":
    main()
```

---

## Advanced Features

### Training Wit.ai with Custom Intents

```python
# wit_trainer.py
import requests
import json
from typing import List, Dict, Any

class WitAITrainer:
    def __init__(self, access_token: str):
        self.access_token = access_token
        self.base_url = "https://api.wit.ai"
        self.headers = {
            'Authorization': f'Bearer {access_token}',
            'Content-Type': 'application/json'
        }
    
    def create_intent(self, intent_name: str) -> bool:
        """Create a new intent"""
        url = f"{self.base_url}/intents"
        data = {'name': intent_name}
        
        try:
            response = requests.post(url, headers=self.headers, json=data)
            response.raise_for_status()
            print(f"✓ Created intent: {intent_name}")
            return True
        except requests.exceptions.RequestException as e:
            print(f"✗ Failed to create intent {intent_name}: {e}")
            return False
    
    def add_training_examples(self, examples: List[Dict[str, Any]]) -> bool:
        """Add training examples to Wit.ai"""
        url = f"{self.base_url}/samples"
        
        success_count = 0
        for example in examples:
            try:
                response = requests.post(url, headers=self.headers, json=example)
                response.raise_for_status()
                success_count += 1
                print(f"✓ Added training example: {example['text']}")
            except requests.exceptions.RequestException as e:
                print(f"✗ Failed to add example: {example['text']} - {e}")
        
        print(f"Successfully added {success_count}/{len(examples)} training examples")
        return success_count == len(examples)
    
    def train_assistant(self):
        """Train the assistant with predefined intents and examples"""
        
        # Define intents
        intents = [
            'greetings',
            'get_weather',
            'set_reminder',
            'play_music',
            'get_time',
            'tell_joke',
            'help',
            'goodbye'
        ]
        
        # Create intents
        for intent in intents:
            self.create_intent(intent)
        
        # Training examples
        training_examples = [
            # Greetings
            {'text': 'hello', 'intents': [{'intent': 'greetings'}]},
            {'text': 'hi there', 'intents': [{'intent': 'greetings'}]},
            {'text': 'good morning', 'intents': [{'intent': 'greetings'}]},
            {'text': 'hey', 'intents': [{'intent': 'greetings'}]},
            
            # Weather
            {'text': 'what is the weather like', 'intents': [{'intent': 'get_weather'}]},
            {'text': 'how is the weather in San Francisco', 'intents': [{'intent': 'get_weather'}]},
            {'text': 'weather forecast for tomorrow', 'intents': [{'intent': 'get_weather'}]},
            {'text': 'is it raining outside', 'intents': [{'intent': 'get_weather'}]},
            
            # Reminders
            {'text': 'remind me to call mom', 'intents': [{'intent': 'set_reminder'}]},
            {'text': 'set a reminder for my meeting', 'intents': [{'intent': 'set_reminder'}]},
            {'text': 'don\'t let me forget to buy groceries', 'intents': [{'intent': 'set_reminder'}]},
            
            # Music
            {'text': 'play some music', 'intents': [{'intent': 'play_music'}]},
            {'text': 'start playing jazz', 'intents': [{'intent': 'play_music'}]},
            {'text': 'put on my favorite playlist', 'intents': [{'intent': 'play_music'}]},
            
            # Time
            {'text': 'what time is it', 'intents': [{'intent': 'get_time'}]},
            {'text': 'current time please', 'intents': [{'intent': 'get_time'}]},
            {'text': 'tell me the time', 'intents': [{'intent': 'get_time'}]},
            
            # Jokes
            {'text': 'tell me a joke', 'intents': [{'intent': 'tell_joke'}]},
            {'text': 'make me laugh', 'intents': [{'intent': 'tell_joke'}]},
            {'text': 'do you know any funny jokes', 'intents': [{'intent': 'tell_joke'}]},
            
            # Help
            {'text': 'help me', 'intents': [{'intent': 'help'}]},
            {'text': 'what can you do', 'intents': [{'intent': 'help'}]},
            {'text': 'how can you assist me', 'intents': [{'intent': 'help'}]},
            
            # Goodbye
            {'text': 'goodbye', 'intents': [{'intent': 'goodbye'}]},
            {'text': 'see you later', 'intents': [{'intent': 'goodbye'}]},
            {'text': 'bye', 'intents': [{'intent': 'goodbye'}]},
        ]
        
        # Add training examples
        self.add_training_examples(training_examples)
        
        print("\n✓ Training complete!")
        print("Note: It may take a few minutes for the training to be fully processed.")

# Usage
def train_wit_ai():
    token = os.getenv('WIT_AI_TOKEN')
    if not token:
        print("Please set WIT_AI_TOKEN environment variable")
        return
    
    trainer = WitAITrainer(token)
    trainer.train_assistant()

if __name__ == "__main__":
    train_wit_ai()
```

---

## Best Practices

### 1. Error Handling and Resilience

```python
import logging
import time
from functools import wraps

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def retry_on_failure(max_retries: int = 3, delay: float = 1.0):
    """Decorator for retrying failed operations"""
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(max_retries):
                try:
                    return func(*args, **kwargs)
                except Exception as e:
                    if attempt == max_retries - 1:
                        logger.error(f"Function {func.__name__} failed after {max_retries} attempts: {e}")
                        raise
                    logger.warning(f"Attempt {attempt + 1} failed: {e}. Retrying in {delay} seconds...")
                    time.sleep(delay * (2 ** attempt))  # Exponential backoff
        return wrapper
    return decorator

class RobustVoiceAssistant:
    def __init__(self, wit_token: str):
        self.wit_client = WitAIClient(wit_token)
        self.fallback_responses = [
            "I'm having trouble understanding right now. Could you try again?",
            "Sorry, I didn't catch that. Can you repeat it?",
            "I'm experiencing some technical difficulties. Please try again in a moment."
        ]
    
    @retry_on_failure(max_retries=3)
    def process_speech_with_fallback(self, text: str) -> str:
        """Process speech with error handling and fallbacks"""
        try:
            result = self.wit_client.message(text)
            return self._generate_response(result)
        except Exception as e:
            logger.error(f"Error processing speech: {e}")
            import random
            return random.choice(self.fallback_responses)
```

### 2. Performance Optimization

```python
import asyncio
import aiohttp
from concurrent.futures import ThreadPoolExecutor
import time

class OptimizedWitClient:
    def __init__(self, access_token: str):
        self.access_token = access_token
        self.session = None
        self.executor = ThreadPoolExecutor(max_workers=4)
    
    async def __aenter__(self):
        self.session = aiohttp.ClientSession(
            headers={'Authorization': f'Bearer {self.access_token}'}
        )
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    async def message_async(self, text: str) -> dict:
        """Async version of message processing"""
        url = "https://api.wit.ai/message"
        params = {'q': text}
        
        async with self.session.get(url, params=params) as response:
            return await response.json()
    
    def process_batch(self, texts: list) -> list:
        """Process multiple texts in parallel"""
        async def process_all():
            async with self:
                tasks = [self.message_async(text) for text in texts]
                return await asyncio.gather(*tasks)
        
        return asyncio.run(process_all())
```

### 3. Security and Privacy

```python
import hashlib
import os
from cryptography.fernet import Fernet

class SecureVoiceAssistant:
    def __init__(self, wit_token: str):
        self.wit_token = wit_token
        self.encryption_key = self._get_or_create_key()
        self.fernet = Fernet(self.encryption_key)
        self.conversation_data = []
    
    def _get_or_create_key(self) -> bytes:
        """Get or create encryption key for sensitive data"""
        key_file = '.assistant_key'
        if os.path.exists(key_file):
            with open(key_file, 'rb') as f:
                return f.read()
        else:
            key = Fernet.generate_key()
            with open(key_file, 'wb') as f:
                f.write(key)
            return key
    
    def _encrypt_data(self, data: str) -> bytes:
        """Encrypt sensitive data"""
        return self.fernet.encrypt(data.encode())
    
    def _decrypt_data(self, encrypted_data: bytes) -> str:
        """Decrypt sensitive data"""
        return self.fernet.decrypt(encrypted_data).decode()
    
    def store_conversation_securely(self, user_input: str, response: str):
        """Store conversation data securely"""
        # Hash user input for privacy
        user_hash = hashlib.sha256(user_input.encode()).hexdigest()[:16]
        
        # Encrypt sensitive parts
        encrypted_response = self._encrypt_data(response)
        
        self.conversation_data.append({
            'user_hash': user_hash,
            'encrypted_response': encrypted_response,
            'timestamp': time.time()
        })
```

---

## Troubleshooting

### Common Issues and Solutions

#### 1. Microphone Not Working
```python
def test_microphone():
    """Test microphone functionality"""
    import speech_recognition as sr
    
    r = sr.Recognizer()
    mic = sr.Microphone()
    
    print("Available microphones:")
    for i, name in enumerate(sr.Microphone.list_microphone_names()):
        print(f"  {i}: {name}")
    
    print("\nTesting microphone...")
    with mic as source:
        print("Adjusting for ambient noise... Please wait.")
        r.adjust_for_ambient_noise(source)
    
    print("Say something!")
    try:
        with mic as source:
            audio = r.listen(source, timeout=5)
        text = r.recognize_google(audio)
        print(f"You said: {text}")
    except sr.WaitTimeoutError:
        print("No speech detected")
    except sr.UnknownValueError:
        print("Could not understand audio")
    except sr.RequestException as e:
        print(f"Error with speech recognition service: {e}")
```

#### 2. Wit.ai API Issues
```python
def test_wit_ai_connection():
    """Test Wit.ai API connection"""
    token = os.getenv('WIT_AI_TOKEN')
    if not token:
        print("❌ WIT_AI_TOKEN not set")
        return False
    
    try:
        response = requests.get(
            'https://api.wit.ai/message',
            headers={'Authorization': f'Bearer {token}'},
            params={'q': 'hello'}
        )
        
        if response.status_code == 200:
            print("✅ Wit.ai connection successful")
            return True
        else:
            print(f"❌ Wit.ai API error: {response.status_code}")
            print(response.text)
            return False
            
    except Exception as e:
        print(f"❌ Connection error: {e}")
        return False
```

#### 3. Audio Dependencies
```bash
# macOS
brew install portaudio
pip install pyaudio

# Ubuntu/Debian
sudo apt-get update
sudo apt-get install portaudio19-dev python3-pyaudio
pip install pyaudio

# Windows
pip install pyaudio
# If that fails, try:
pip install pipwin
pipwin install pyaudio
```

---

This comprehensive tutorial provides everything you need to build a voice assistant with Wit.ai, from basic integration to advanced features like secure conversation storage and performance optimization. The demo application demonstrates real-world usage patterns and best practices for production deployment.
