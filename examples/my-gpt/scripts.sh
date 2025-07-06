#!/bin/bash

# Development helper script for My GPT

case "$1" in
  "start")
    echo "Starting My GPT application..."
    docker compose up --build
    ;;
  "stop")
    echo "Stopping My GPT application..."
    docker compose down
    ;;
  "restart")
    echo "Restarting My GPT application..."
    docker compose down
    docker compose up --build
    ;;
  "logs")
    if [ -n "$2" ]; then
      echo "Showing logs for $2..."
      docker compose logs -f "$2"
    else
      echo "Showing all logs..."
      docker compose logs -f
    fi
    ;;
  "health")
    echo "Checking backend health..."
    curl -s http://localhost:8000/health | jq '.' || echo "Backend not responding or jq not installed"
    ;;
  "clean")
    echo "Cleaning up Docker resources..."
    docker compose down -v
    docker system prune -f
    ;;
  "dev-backend")
    echo "Starting backend in development mode..."
    cd backend
    pip install -r requirements.txt
    uvicorn main:app --reload --host 0.0.0.0 --port 8000
    ;;
  "dev-frontend")
    echo "Starting frontend in development mode..."
    cd frontend
    npm install
    npm start
    ;;
  *)
    echo "Usage: $0 {start|stop|restart|logs [service]|health|clean|dev-backend|dev-frontend}"
    echo ""
    echo "Commands:"
    echo "  start         - Start the application with Docker Compose"
    echo "  stop          - Stop the application"
    echo "  restart       - Restart the application"
    echo "  logs [service] - Show logs (optionally for specific service)"
    echo "  health        - Check backend health"
    echo "  clean         - Clean up Docker resources"
    echo "  dev-backend   - Run backend in development mode"
    echo "  dev-frontend  - Run frontend in development mode"
    exit 1
    ;;
esac
