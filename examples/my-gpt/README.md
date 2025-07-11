# My GPT - AI Chatbot with Voice & Modern UI

A full-stack AI chatbot application with a modern ChatGPT-like interface, powered by Ollama. Features persistent conversation memory, voice input/output, streaming responses, and a beautiful futuristic UI. Built with FastAPI backend and React frontend, containerized with Docker Compose.

![1752203747181](image/README/1752203747181.png)

![1752203762571](image/README/1752203762571.png)

## Features

### 🤖 **Core AI Features**
- **ChatGPT-like Interface**: Clean, modern chat interface with streaming responses
- **Persistent Conversation Memory**: AI remembers the last 20 messages for contextual responses
- **Multiple Models**: Support for various Ollama models (llama3, deepseek-r1, etc.)
- **Real-time Streaming**: See responses appear as they're generated

### 🎨 **Modern UI/UX**
- **Futuristic Design**: Glassmorphism effects, animated background, and modern styling
- **Dark/Light Mode**: Toggle between themes with persistent preferences
- **Responsive Layout**: Optimized for both desktop and mobile devices
- **Message History Indicator**: Visual feedback showing conversation context size
- **Loading States**: Elegant typing indicators and streaming animations

### 🎤 **Voice Features**
- **Voice Input**: Speech-to-text using Web Speech API - click microphone to speak
- **Text-to-Speech**: AI responses can be read aloud with natural-sounding voices
- **Auto-Read Mode**: Automatically read responses when they complete
- **Smart Voice Selection**: Prioritizes high-quality system voices (macOS, Windows, Chrome)
- **Voice Controls**: Play, stop, and test voice features

### ⚙️ **Settings & Configuration**
- **Comprehensive Settings Panel**: Configure appearance, voice, and chat behavior
- **Voice Testing**: Test and preview selected text-to-speech voice
- **System Status**: Real-time backend health and feature compatibility monitoring
- **Persistent Preferences**: All settings saved to browser localStorage

### � **Technical Features**
- **FastAPI Backend**: High-performance API with automatic OpenAPI documentation
- **React Frontend**: Modern, responsive UI with hooks and context management
- **Docker Compose**: Easy deployment and container management
- **Real-time Health Monitoring**: Backend service status with visual indicators
- **Error Handling**: Graceful error handling with user-friendly messages

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│  React Frontend │────▶│  FastAPI Backend│────▶│  Ollama Server  │
│   (Port 3000)   │     │   (Port 8000)   │     │   (External)    │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## Prerequisites

- **Docker and Docker Compose** installed
- **Ollama server** running and accessible (default: `http://viridian.ise.utk.edu:11434`)
- **Available models** on your Ollama server (default: `llama3`)
- **Modern web browser** with support for:
  - Speech Recognition (Chrome, Edge, Safari)
  - Speech Synthesis (all modern browsers)
  - ES6+ JavaScript features

## Quick Start

1. **Clone and navigate to the project**:
   ```bash
   cd /path/to/my-gpt
   ```

2. **Create environment file**:
   ```bash
   cp .env.example .env
   ```

3. **Edit the `.env` file** to configure your Ollama server:
   ```env
   OLLAMA_BASE_URL=http://your-ollama-server:11434
   LLM_MODEL=llama3
   ```

4. **Start the application**:
   ```bash
   docker compose up --build
   ```

5. **Access the application**:
   - **Frontend**: http://localhost:3000
   - **Backend API**: http://localhost:8000
   - **API Documentation**: http://localhost:8000/docs

## Using the Application

### Basic Chat
1. Type your message in the input field and press Enter or click Send
2. Watch as the AI responds in real-time with streaming text
3. The AI remembers your conversation history (last 20 messages)

### Voice Features
1. **Voice Input**: Click the microphone button (🎤) to speak your question
2. **Text-to-Speech**: 
   - Toggle auto-read in settings (⚙️) to hear all responses
   - Click the speaker button (🎧) on individual messages to hear them
   - Use the stop button (🛑) to interrupt speech

### Settings & Customization
1. Click the settings button (⚙️) in the header
2. Configure:
   - **Dark/Light mode** toggle
   - **Auto-read responses** for hands-free operation
   - **Voice testing** to preview TTS voice
   - **System status** monitoring

### Navigation
- **Clear Chat**: Remove all messages and start fresh
- **Refresh**: Check backend connectivity status
- **Theme Toggle**: Switch between light/dark modes (☀️/🌙)
- **Memory Indicator**: Shows conversation context size (🧠)

## Environment Variables

### Backend Configuration
- `OLLAMA_BASE_URL`: Base URL of your Ollama server
- `LLM_MODEL`: Model to use (e.g., `llama3`, `deepseek-r1:8b`)
- `LOG_LEVEL`: Logging level (DEBUG, INFO, WARNING, ERROR)

### Frontend Configuration
- `REACT_APP_BACKEND_URL`: Backend API URL (for production builds)

## API Endpoints

### Health Check
```
GET /health
```
Returns the health status of the backend and Ollama service.

### Chat (Non-streaming)
```
POST /chat
{
  "message": "Your message here",
  "conversation_id": "optional-conversation-id",
  "history": [
    {"role": "user", "content": "Previous message"},
    {"role": "assistant", "content": "Previous response"}
  ]
}
```

### Chat (Streaming)
```
POST /chat/stream
{
  "message": "Your message here", 
  "conversation_id": "optional-conversation-id",
  "history": [
    {"role": "user", "content": "Previous message"},
    {"role": "assistant", "content": "Previous response"}
  ]
}
```
Returns Server-Sent Events (SSE) stream for real-time response generation.

### Models
```
GET /models
```
Returns information about the current model and configuration.

## Development

### Running in Development Mode

1. **Backend only** (with auto-reload):
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Frontend only**:
   ```bash
   cd frontend
   npm install
   npm start
   ```

### Project Structure

```
my-gpt/
├── docker-compose.yml          # Docker Compose configuration
├── .env.example               # Environment variables template
├── .gitignore                 # Git ignore rules
├── README.md                  # This file
├── backend/                   # FastAPI backend
│   ├── Dockerfile            # Backend Docker configuration
│   ├── requirements.txt      # Python dependencies
│   ├── main.py              # FastAPI application with streaming endpoints
│   └── ollama_service.py     # Ollama integration with conversation history
└── frontend/                  # React frontend
    ├── Dockerfile            # Frontend Docker configuration
    ├── package.json          # Node.js dependencies
    ├── public/               # Static files
    │   ├── index.html
    │   └── manifest.json
    └── src/                  # React source code
        ├── index.js          # Application entry point
        ├── index.css         # Global styles
        ├── App.js            # Main component with voice features
        └── App.css           # Component styles with themes
```

## Key Technologies & Libraries

### Backend
- **FastAPI**: Modern Python web framework
- **LangChain**: AI/ML integration framework
- **Ollama**: Local LLM inference
- **Server-Sent Events**: Real-time streaming
- **Pydantic**: Data validation and serialization

### Frontend
- **React 18**: Modern React with hooks
- **Axios**: HTTP client for API calls
- **React Markdown**: Markdown rendering for AI responses
- **UUID**: Unique identifier generation
- **Web Speech API**: Voice input/output
- **CSS Variables**: Dynamic theming support

## Troubleshooting

### Common Issues

1. **Backend shows "unhealthy" status**:
   - Check if your Ollama server is running and accessible
   - Verify the `OLLAMA_BASE_URL` in your `.env` file
   - Ensure the specified model is available on your Ollama server

2. **Frontend can't connect to backend**:
   - Verify both containers are running: `docker compose ps`
   - Check if backend is accessible: `curl http://localhost:8000/health`
   - Ensure CORS is properly configured

3. **Voice features not working**:
   - **Speech Recognition**: Requires HTTPS or localhost, check browser permissions
   - **Text-to-Speech**: Ensure browser supports Web Speech API
   - **Microphone Access**: Grant microphone permissions when prompted
   - **No Voice Output**: Check system volume and browser audio settings

4. **Settings not saving**:
   - Ensure browser allows localStorage
   - Check if running in incognito/private mode
   - Clear browser cache and try again

5. **Docker build fails**:
   - Make sure Docker has enough memory allocated
   - Check for any syntax errors in Dockerfiles
   - Try cleaning Docker cache: `docker system prune`

6. **Streaming responses not working**:
   - Check network connectivity
   - Verify backend logs for errors
   - Try the non-streaming endpoint first

### Checking Logs

```bash
# View all logs
docker compose logs

# View specific service logs
docker compose logs backend
docker compose logs frontend

# Follow logs in real-time
docker compose logs -f
```

### Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| Basic Chat | ✅ | ✅ | ✅ | ✅ |
| Speech Recognition | ✅ | ❌ | ✅ | ✅ |
| Text-to-Speech | ✅ | ✅ | ✅ | ✅ |
| Dark/Light Mode | ✅ | ✅ | ✅ | ✅ |
| Streaming | ✅ | ✅ | ✅ | ✅ |

Note: Firefox doesn't support Web Speech Recognition API yet.

## Customization

### Adding New Models

1. Update the `LLM_MODEL` environment variable in `.env`
2. Restart the application: `docker compose restart`

### Modifying the UI

- Edit files in `frontend/src/` to customize the interface
- Modify `App.css` for styling changes
- Update `App.js` for functionality changes
- The application will automatically rebuild when using Docker Compose

### Voice Customization

- **Voice Selection**: The app automatically selects the best available voice
- **Voice Preferences**: Modify the `naturalVoiceNames` array in `App.js`
- **Speech Rate**: Adjust the `utterance.rate` value for faster/slower speech
- **Voice Languages**: Add support for other languages in voice selection logic

### Theme Customization

- **CSS Variables**: Modify theme colors in `App.css` root variables
- **Dark Mode**: Customize dark theme colors in the `[data-theme="dark"]` section
- **Animations**: Adjust glassmorphism and particle effects
- **Layout**: Modify responsive breakpoints and container widths

### Adding Features

- **Backend**: Add new endpoints in `backend/main.py`
- **Frontend**: Add new components in `frontend/src/`
- **Voice Features**: Extend Web Speech API integration
- **Settings**: Add new configuration options to the settings modal

## Advanced Features

### Conversation Memory Management

The application maintains conversation context by:
- Storing the last 20 messages in the frontend state
- Sending conversation history with each API request
- Using LangChain's message formatting in the backend
- Automatically managing token limits to prevent overflow

### Voice Processing Pipeline

1. **Speech Recognition**: Browser captures audio → converts to text
2. **Text Processing**: User input processed through normal chat flow
3. **Response Generation**: AI generates response via streaming
4. **Text-to-Speech**: Smart voice selection → natural audio output

### Real-time Streaming

The streaming implementation:
- Uses Server-Sent Events (SSE) for real-time communication
- Handles chunked responses from the LLM
- Provides visual feedback during generation
- Supports graceful error handling and recovery

### Smart Voice Selection

The app prioritizes voices in this order:
1. **High-quality local voices** (macOS: Samantha, Alex; Windows: Zira Desktop)
2. **Enhanced network voices** (Google, Microsoft enhanced)
3. **Fallback system voices** (any English voice)
4. **Default voice** (system default as last resort)

## Production Deployment

For production deployment:

1. **Update environment variables** for production
2. **Build production images**:
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build
   ```
3. **Use a reverse proxy** like Nginx for SSL termination
4. **Configure proper logging** and monitoring

## Use GitHub Workflow

- Note to create production server ssh-key
```bash
   # On your local machine
   ssh-keygen -t rsa -b 4096 -C "github-actions-deploy" -f ~/.ssh/deploy_key

   # Copy public key to production server
   ssh-copy-id -i ~/.ssh/deploy_key.pub xli27@viridian.ise.utk.edu

   # Add the private key content to GitHub secret PROD_SSH_KEY
   cat ~/.ssh/deploy_key

   # Find it under ~/.ssh/
```

- The workflow works:  | v001
   - Endpoint: http://viridian.ise.utk.edu:3002/ 

- To run mannually | v.001
```bash

   docker build --platform linux/amd64 -t my-gpt-backend:latest -t ilabutk/my-gpt-backend:latest ./backend --target production
   docker push ilabutk/my-gpt-backend:latest

   docker build --platform linux/amd64 -t my-gpt-frontend:latest -t ilabutk/my-gpt-frontend:latest ./frontend --target production
   docker push ilabutk/my-gpt-frontend:latest

   docker stop my-gpt-backend my-gpt-backend
   docker rm my-gpt-backend my-gpt-backend

   docker stop my-gpt-backend my-gpt-frontend
   docker rm my-gpt-backend my-gpt-frontend

   docker run -d \
      --name my-gpt-backend \
      -p 8002:8000 \
      --restart unless-stopped \
      ilabutk/my-gpt-backend:latest
   

   docker run -d \
      --name my-gpt-frontend \
      -p 3002:80 \
      -e REACT_APP_BACKEND_URL=http://viridian.ise.utk.edu:8002 \
      --restart unless-stopped \
      ilabutk/my-gpt-frontend:latest   
```
- prod: `m1/m2.viridian.ise.utk.edu`

## Local CI/CD Simulation with act

To simulate the GitHub Actions workflow locally (for testing CI/CD and deployment):

```bash
cd /Users/xli/Documents/GitHub/HOWTO_AI_Dev_Tools
act -j mygpt-deploy --env examples/my-gpt/.env.prod
```

- This will run the `mygpt-deploy` job using your production environment variables.
- Make sure you have [act](https://github.com/nektos/act) installed and Docker running.
- You may need to adjust secrets or mount SSH keys as required for deployment steps.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly (including voice features across browsers)
5. Update documentation if needed
6. Submit a pull request

### Development Tips

- **Voice Features**: Test across different browsers and operating systems
- **Responsive Design**: Verify UI works on mobile and desktop
- **Accessibility**: Ensure keyboard navigation and screen reader compatibility
- **Performance**: Monitor memory usage with conversation history
- **Error Handling**: Test offline scenarios and API failures

## Changelog

### Version 2.0 (Latest)
- ✨ **Voice Input**: Speech-to-text with Web Speech API
- 🔊 **Text-to-Speech**: Natural voice output with smart voice selection
- 🎨 **Modern UI**: Futuristic design with glassmorphism and animations
- 🌙 **Dark/Light Mode**: Theme switching with persistent preferences
- 🧠 **Conversation Memory**: Context-aware responses with message history
- ⚡ **Real-time Streaming**: Server-Sent Events for live response generation
- ⚙️ **Settings Panel**: Comprehensive configuration interface
- 📱 **Enhanced Mobile**: Improved responsive design and touch interactions
- 🔧 **System Monitoring**: Real-time health status and compatibility checks

### Version 1.0
- 🤖 Basic ChatGPT-like interface
- 🚀 FastAPI backend with Ollama integration
- ⚛️ React frontend with basic chat functionality
- 🐳 Docker Compose deployment
- 📊 Health monitoring and status indicators

---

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

## License

This project is open source and available under the [MIT License](LICENSE).
