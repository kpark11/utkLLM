# My GPT - ChatGPT-like Interface with Ollama

A full-stack application that provides a ChatGPT-like interface powered by Ollama. The backend is built w2. **Docker 3. **Frontend can't connect to backend**:
   - Verify both containers are running: `docker compose ps`
   - Check if backend is accessible: `curl http://localhost:8000/health`
   - Ensure CORS is properly configured

4. **Docker build fails**:fails**:
   - Make sure Docker has enough memory allocated
   - Check for any syntax errors in Dockerfiles
   - Try cleaning Docker cache: `docker system prune`

### Checking Logs

```bash
# View all logs
docker compose logs

# View specific service logs
docker compose logs backend
docker compose logs frontend

# Follow logs in real-time
docker compose logs -f
```e frontend with React, both containerized with Docker Compose.

## Features

- 🤖 **ChatGPT-like Interface**: Clean, modern chat interface similar to ChatGPT
- 🚀 **FastAPI Backend**: High-performance API with automatic OpenAPI documentation
- ⚛️ **React Frontend**: Modern, responsive UI with real-time chat
- 🐳 **Docker Compose**: Easy deployment and management
- 🦙 **Ollama Integration**: Powered by your own Ollama instance
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🔄 **Real-time Status**: Backend health monitoring
- 💬 **Conversation History**: Persistent chat history during session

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

- Docker and Docker Compose installed
- Access to an Ollama server (default: `http://viridian.ise.utk.edu:11434`)
- Available models on your Ollama server (default: `llama3`)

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
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Documentation: http://localhost:8000/docs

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

### Chat
```
POST /chat
{
  "message": "Your message here",
  "conversation_id": "optional-conversation-id"
}
```
Sends a message to the AI and returns the response.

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
│   ├── main.py              # FastAPI application
│   └── ollama_service.py     # Ollama integration service
└── frontend/                  # React frontend
    ├── Dockerfile            # Frontend Docker configuration
    ├── package.json          # Node.js dependencies
    ├── public/               # Static files
    │   ├── index.html
    │   └── manifest.json
    └── src/                  # React source code
        ├── index.js
        ├── index.css
        ├── App.js
        └── App.css
```

## Troubleshooting

### Common Issues

1. **Backend shows "unhealthy" status**:
   - Check if your Ollama server is running and accessible
   - Verify the `OLLAMA_BASE_URL` in your `.env` file
   - Ensure the specified model is available on your Ollama server

2. **Frontend can't connect to backend**:
   - Verify both containers are running: `docker-compose ps`
   - Check if backend is accessible: `curl http://localhost:8000/health`
   - Ensure CORS is properly configured

3. **Docker build fails**:
   - Make sure Docker has enough memory allocated
   - Check for any syntax errors in Dockerfiles
   - Try cleaning Docker cache: `docker system prune`

### Checking Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs backend
docker-compose logs frontend

# Follow logs in real-time
docker-compose logs -f
```

## Customization

### Adding New Models

1. Update the `LLM_MODEL` environment variable in `.env`
2. Restart the application: `docker compose restart`

### Modifying the UI

- Edit files in `frontend/src/` to customize the interface
- The application will automatically rebuild when using Docker Compose

### Adding Features

- Backend: Add new endpoints in `backend/main.py`
- Frontend: Add new components in `frontend/src/`

## Production Deployment

For production deployment:

1. **Update environment variables** for production
2. **Build production images**:
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build
   ```
3. **Use a reverse proxy** like Nginx for SSL termination
4. **Configure proper logging** and monitoring

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).
