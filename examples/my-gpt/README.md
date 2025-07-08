# My GPT - AI Chatbot with Voice & Modern UI

A full-stack AI chatbot application with a modern ChatGPT-like interface, powered by Ollama. Features persistent conversation memory, voice input/output, streaming responses, and a beautiful futuristic UI. Built with FastAPI backend and React frontend, containerized with Docker Compose.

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

   Find it under ~/.ssh/
```

- To run mannually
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

## License

This project is open source and available under the [MIT License](LICENSE).
