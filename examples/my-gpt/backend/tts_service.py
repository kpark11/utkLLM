"""
Text-to-Speech Service with multiple AI voice providers
Supports OpenAI, Azure Cognitive Services, ElevenLabs, and more
"""

import os
import json
import asyncio
import httpx
from typing import Dict, Optional, List
from fastapi import HTTPException
from pydantic import BaseModel
import tempfile
from pathlib import Path

class TTSConfig(BaseModel):
    openai_api_key: Optional[str] = None
    azure_key: Optional[str] = None
    azure_region: Optional[str] = None
    elevenlabs_api_key: Optional[str] = None

class OpenAITTSRequest(BaseModel):
    text: str
    voice: str = "nova"  # alloy, echo, fable, onyx, nova, shimmer
    model: str = "tts-1-hd"  # tts-1 or tts-1-hd
    speed: float = 1.0

class AzureTTSRequest(BaseModel):
    text: str
    voice: str = "en-US-JennyNeural"
    rate: str = "medium"
    pitch: str = "medium"

class ElevenLabsTTSRequest(BaseModel):
    text: str
    voice_id: str = "EXAVITQu4vr4xnSDxMaL"  # Bella
    model_id: str = "eleven_turbo_v2"
    voice_settings: Optional[Dict] = {
        "stability": 0.5,
        "similarity_boost": 0.75,
        "style": 0.5,
        "use_speaker_boost": True
    }

class TTSService:
    def __init__(self):
        self.config = TTSConfig(
            openai_api_key=os.getenv("OPENAI_API_KEY"),
            azure_key=os.getenv("AZURE_SPEECH_KEY"),
            azure_region=os.getenv("AZURE_SPEECH_REGION", "eastus"),
            elevenlabs_api_key=os.getenv("ELEVENLABS_API_KEY")
        )
        
        # HTTP client for API calls
        self.http_client = httpx.AsyncClient(timeout=30.0)
    
    async def __aenter__(self):
        return self
    
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        await self.http_client.aclose()
    
    def get_available_providers(self) -> Dict[str, bool]:
        """Check which TTS providers are available based on API keys"""
        return {
            "browser": True,  # Always available in frontend
            "openai": bool(self.config.openai_api_key),
            "azure": bool(self.config.azure_key and self.config.azure_region),
            "elevenlabs": bool(self.config.elevenlabs_api_key)
        }
    
    async def generate_openai_speech(self, request: OpenAITTSRequest) -> bytes:
        """Generate speech using OpenAI TTS API"""
        if not self.config.openai_api_key:
            raise HTTPException(status_code=503, detail="OpenAI API key not configured")
        
        url = "https://api.openai.com/v1/audio/speech"
        headers = {
            "Authorization": f"Bearer {self.config.openai_api_key}",
            "Content-Type": "application/json"
        }
        
        data = {
            "model": request.model,
            "input": request.text,
            "voice": request.voice,
            "speed": request.speed,
            "response_format": "mp3"
        }
        
        try:
            response = await self.http_client.post(url, headers=headers, json=data)
            response.raise_for_status()
            return response.content
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, 
                              detail=f"OpenAI TTS API error: {e.response.text}")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"OpenAI TTS error: {str(e)}")
    
    async def generate_azure_speech(self, request: AzureTTSRequest) -> bytes:
        """Generate speech using Azure Cognitive Services"""
        if not self.config.azure_key or not self.config.azure_region:
            raise HTTPException(status_code=503, detail="Azure Speech API key or region not configured")
        
        url = f"https://{self.config.azure_region}.tts.speech.microsoft.com/cognitiveservices/v1"
        headers = {
            "Ocp-Apim-Subscription-Key": self.config.azure_key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "audio-16khz-128kbitrate-mono-mp3"
        }
        
        # Create SSML for better voice control
        ssml = f"""
        <speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>
            <voice name='{request.voice}'>
                <prosody rate='{request.rate}' pitch='{request.pitch}'>
                    {request.text}
                </prosody>
            </voice>
        </speak>
        """
        
        try:
            response = await self.http_client.post(url, headers=headers, content=ssml)
            response.raise_for_status()
            return response.content
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code,
                              detail=f"Azure TTS API error: {e.response.text}")
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Azure TTS error: {str(e)}")
    
    async def generate_elevenlabs_speech(self, request: ElevenLabsTTSRequest) -> bytes:
        """Generate speech using ElevenLabs API"""
        if not self.config.elevenlabs_api_key:
            raise HTTPException(status_code=503, detail="ElevenLabs API key not configured")
        
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{request.voice_id}"
        headers = {
            "xi-api-key": self.config.elevenlabs_api_key,
            "Content-Type": "application/json"
        }
        
        data = {
            "text": request.text,
            "model_id": request.model_id,
            "voice_settings": request.voice_settings or {
                "stability": 0.5,
                "similarity_boost": 0.75,
                "style": 0.5,
                "use_speaker_boost": True
            }
        }
        
        try:
            response = await self.http_client.post(url, headers=headers, json=data)
            response.raise_for_status()
            return response.content
        except httpx.HTTPStatusError as e:
            error_detail = "ElevenLabs TTS API error"
            try:
                error_data = e.response.json()
                error_detail = f"ElevenLabs TTS API error: {error_data.get('detail', {}).get('message', e.response.text)}"
            except:
                error_detail = f"ElevenLabs TTS API error: {e.response.text}"
            raise HTTPException(status_code=e.response.status_code, detail=error_detail)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"ElevenLabs TTS error: {str(e)}")
    
    def get_voice_options(self) -> Dict[str, List[Dict]]:
        """Get available voice options for each provider"""
        return {
            "openai": [
                {"id": "alloy", "name": "Alloy", "description": "Neutral and clear"},
                {"id": "echo", "name": "Echo", "description": "Male voice"},
                {"id": "fable", "name": "Fable", "description": "British accent"},
                {"id": "onyx", "name": "Onyx", "description": "Deep male voice"},
                {"id": "nova", "name": "Nova", "description": "Female voice (recommended)"},
                {"id": "shimmer", "name": "Shimmer", "description": "Gentle female voice"}
            ],
            "azure": [
                {"id": "en-US-JennyNeural", "name": "Jenny (Neural)", "description": "Natural female voice"},
                {"id": "en-US-GuyNeural", "name": "Guy (Neural)", "description": "Natural male voice"},
                {"id": "en-US-AriaNeural", "name": "Aria (Neural)", "description": "Conversational female"},
                {"id": "en-US-DavisNeural", "name": "Davis (Neural)", "description": "Conversational male"},
                {"id": "en-US-AmberNeural", "name": "Amber (Neural)", "description": "Warm female voice"},
                {"id": "en-US-AnaNeural", "name": "Ana (Neural)", "description": "Enthusiastic female"},
                {"id": "en-US-BrandonNeural", "name": "Brandon (Neural)", "description": "Young male voice"},
                {"id": "en-US-ChristopherNeural", "name": "Christopher (Neural)", "description": "Mature male voice"}
            ],
            "elevenlabs": [
                {"id": "EXAVITQu4vr4xnSDxMaL", "name": "Bella", "description": "Expressive female voice (recommended)"},
                {"id": "ErXwobaYiN019PkySvjV", "name": "Antoni", "description": "Well-rounded male voice"},
                {"id": "VR6AewLTigWG4xSOukaG", "name": "Arnold", "description": "Crisp male voice"},
                {"id": "pNInz6obpgDQGcFmaJgB", "name": "Adam", "description": "Deep male voice"},
                {"id": "yoZ06aMxZJJ28mfd3POQ", "name": "Sam", "description": "Conversational male"},
                {"id": "AZnzlk1XvdvUeBnXmlld", "name": "Domi", "description": "Strong female voice"},
                {"id": "CYw3kZ02Hs0563khs1Fj", "name": "Dave", "description": "Versatile male voice"}
            ]
        }

# Global TTS service instance
tts_service = TTSService()
