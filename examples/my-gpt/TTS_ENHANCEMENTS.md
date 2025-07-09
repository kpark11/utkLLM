# Enhanced TTS (Text-to-Speech) Implementation

## Overview
The My-GPT application has been enhanced with advanced AI-powered text-to-speech capabilities, providing multiple voice options from leading AI providers.

## Features Added

### 🎯 Multiple TTS Providers
- **Browser TTS**: Built-in browser voices (always available)
- **OpenAI TTS**: High-quality AI voices (Nova, Alloy, Echo, Fable, Onyx, Shimmer)
- **Azure Cognitive Services**: Neural voices with natural intonation
- **ElevenLabs**: Ultra-realistic AI voices with emotion and style control

### 🔧 Smart Provider Selection
- Automatic detection of available providers based on API key configuration
- Intelligent fallback to browser TTS if cloud providers are unavailable
- Provider preferences saved to localStorage

### 🎵 Voice Customization
- Multiple voice options for each provider
- Voice preferences saved per provider
- Real-time voice testing capabilities
- Enhanced voice selection algorithm for natural-sounding speech

### ⚙️ Enhanced Settings UI
- TTS provider selection dropdown
- Voice selection for each provider
- Auto-read responses toggle
- Test voice functionality

## Backend Changes

### New Files
- `backend/tts_service.py`: Comprehensive TTS service supporting all providers
- Enhanced API endpoints for each TTS provider

### API Endpoints Added
- `GET /tts/providers`: Check available TTS providers
- `GET /tts/voices`: Get voice options for each provider
- `POST /tts/openai/generate`: Generate speech using OpenAI TTS
- `POST /tts/azure/generate`: Generate speech using Azure TTS
- `POST /tts/elevenlabs/generate`: Generate speech using ElevenLabs TTS

### Dependencies
- `httpx`: Async HTTP client for API calls
- All existing FastAPI/Pydantic dependencies

## Frontend Changes

### New Files
- `frontend/src/services/ttsService.js`: Enhanced TTS service class

### Enhanced Features
- Automatic provider availability detection
- Improved voice selection algorithm
- Better error handling with graceful fallbacks
- Provider switching without page reload
- Voice preference persistence

## Configuration

### Environment Variables
Add these optional environment variables to `.env` to enable AI voices:

```bash
# OpenAI TTS
OPENAI_API_KEY=your_openai_api_key_here

# Azure Cognitive Services
AZURE_SPEECH_KEY=your_azure_speech_key_here
AZURE_SPEECH_REGION=eastus

# ElevenLabs
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
```

### Getting API Keys

#### OpenAI
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add billing information (TTS is very affordable, ~$15 per 1M characters)

#### Azure Cognitive Services
1. Go to [Azure Portal](https://portal.azure.com/)
2. Create a Speech Services resource
3. Copy the key and region

#### ElevenLabs
1. Go to [ElevenLabs](https://elevenlabs.io/)
2. Sign up for an account
    - Used my iLab.utk@gmail to create an account
3. Get your API key from the profile section

## Usage

### For Users
1. Open the settings panel (⚙️ icon)
2. Select your preferred TTS provider
3. Choose a voice for that provider
4. Test the voice with the "Test Voice" button
5. Enable "Auto-read responses" if desired
6. Click the 🔊 icon next to any message to hear it spoken

### For Developers
The TTS service is modular and easily extensible:

```javascript
import ttsService from './services/ttsService';

// Use the configured provider
await ttsService.speak("Hello world!");

// Use a specific provider
await ttsService.speak("Hello world!", { provider: 'openai' });

// Get available providers
const providers = ttsService.getAvailableProviders();
```

## Voice Quality Comparison

### Browser TTS
- ✅ Always available
- ✅ No API costs
- ❌ Basic robotic voices
- ❌ Limited voice options

### OpenAI TTS
- ✅ High-quality AI voices
- ✅ Good variety (6 voices)
- ✅ Fast generation
- ✅ Affordable pricing (~$15/1M chars)
- ❌ Requires API key

### Azure TTS
- ✅ Neural voices with natural intonation
- ✅ Many voice options
- ✅ SSML support for advanced control
- ✅ Good pricing
- ❌ Requires Azure account

### ElevenLabs
- ✅ Ultra-realistic AI voices
- ✅ Emotion and style control
- ✅ Celebrity-like voice quality
- ❌ Most expensive option
- ❌ Slower generation
- ❌ Limited free tier

## Best Practices

### For Production
1. Set up at least OpenAI TTS for better voice quality
2. Configure multiple providers for redundancy
3. Monitor API usage and costs
4. Set reasonable rate limits

### For Development
1. Use browser TTS for initial development
2. Test with one cloud provider before adding others
3. Handle API failures gracefully

## Troubleshooting

### Common Issues
1. **No AI voices available**: Check API keys in `.env` file
2. **Voice sounds robotic**: Switch to OpenAI or ElevenLabs provider
3. **TTS not working**: Check browser compatibility and permissions
4. **API errors**: Verify API keys and account billing status

### Debug Steps
1. Check browser console for errors
2. Verify backend `/tts/providers` endpoint returns expected providers
3. Test API keys with direct API calls
4. Check network connectivity for cloud providers

## Performance Notes

- Browser TTS: Instant, no network requests
- OpenAI TTS: ~1-2 seconds generation time
- Azure TTS: ~1-3 seconds generation time  
- ElevenLabs: ~3-5 seconds generation time

Audio is streamed and played immediately when ready, providing a smooth user experience.
