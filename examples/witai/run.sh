#!/bin/bash

# Wit.ai Text-to-Speech App - Quick Start Script
# This script sets up the virtual environment and runs the application

set -e  # Exit on any error

echo "🎤 Wit.ai Text-to-Speech App - Quick Start"
echo "=========================================="

# Check if Python is available
if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null; then
    echo "❌ Error: Python is not installed or not in PATH"
    echo "Please install Python 3.7+ and try again"
    exit 1
fi

# Use python3 if available, otherwise python
PYTHON_CMD="python3"
if ! command -v python3 &> /dev/null; then
    PYTHON_CMD="python"
fi

echo "✅ Using Python: $($PYTHON_CMD --version)"

# Create virtual environment if it doesn't exist
if [ ! -d ".venv" ]; then
    echo "📦 Creating virtual environment..."
    $PYTHON_CMD -m venv .venv
    echo "✅ Virtual environment created"
else
    echo "📦 Virtual environment already exists"
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source .venv/bin/activate

# Upgrade pip
echo "⬆️  Upgrading pip..."
python -m pip install --upgrade pip > /dev/null 2>&1

# Install dependencies
echo "📥 Installing dependencies..."
if [ -f "requirements.txt" ]; then
    pip install -r requirements.txt > /dev/null 2>&1
    echo "✅ Dependencies installed"
else
    echo "❌ Error: requirements.txt not found"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        echo "⚙️  Setting up environment file..."
        cp .env.example .env
        echo "📝 Created .env file from .env.example"
        echo ""
        echo "⚠️  IMPORTANT: You need to configure your Wit.ai token!"
        echo "   1. Edit the .env file"
        echo "   2. Replace 'YOUR_TOKEN_HERE' with your actual Wit.ai token"
        echo "   3. Get your token from: https://wit.ai/ → Settings → API Details"
        echo ""
        read -p "Press Enter after you've configured your .env file..."
    else
        echo "❌ Error: .env.example file not found"
        exit 1
    fi
else
    echo "⚙️  Environment file (.env) already exists"
fi

# Check if token is configured
if grep -q "R62TBWRTS2CNDSZUJ3ZPN735KFJEB5ZV\|YOUR_TOKEN_HERE" .env 2>/dev/null; then
    echo ""
    echo "⚠️  WARNING: It looks like you're using the example token or haven't configured your token yet."
    echo "   Make sure to use your own Wit.ai token for production use."
    echo ""
fi

# Default to production mode if no argument is given
MODE=${1:-prod}

if [ "$MODE" = "prod" ]; then
    echo "🚀 Starting with Gunicorn (production mode)..."
    exec gunicorn -w 4 -b 0.0.0.0:8080 app:app
else
    echo "🚀 Starting the application..."
    echo ""
    echo "📍 The app will be available at: http://localhost:8080"
    echo "🔧 Use the 'Debug Info' button in the app if you encounter issues"
    echo "🛑 Press Ctrl+C to stop the server"
    echo ""

    # Run the application
    python app.py
fi
