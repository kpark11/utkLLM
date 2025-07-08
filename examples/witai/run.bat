@echo off
setlocal enabledelayedexpansion

REM Wit.ai Text-to-Speech App - Quick Start Script (Windows)
REM This script sets up the virtual environment and runs the application

echo 🎤 Wit.ai Text-to-Speech App - Quick Start
echo ==========================================

REM Check if Python is available
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Error: Python is not installed or not in PATH
    echo Please install Python 3.7+ and try again
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
echo ✅ Using Python: !PYTHON_VERSION!

REM Create virtual environment if it doesn't exist
if not exist ".venv" (
    echo 📦 Creating virtual environment...
    python -m venv .venv
    echo ✅ Virtual environment created
) else (
    echo 📦 Virtual environment already exists
)

REM Activate virtual environment
echo 🔧 Activating virtual environment...
call .venv\Scripts\activate.bat

REM Upgrade pip
echo ⬆️  Upgrading pip...
python -m pip install --upgrade pip >nul 2>&1

REM Install dependencies
echo 📥 Installing dependencies...
if exist "requirements.txt" (
    pip install -r requirements.txt >nul 2>&1
    echo ✅ Dependencies installed
) else (
    echo ❌ Error: requirements.txt not found
    pause
    exit /b 1
)

REM Check if .env file exists
if not exist ".env" (
    if exist ".env.example" (
        echo ⚙️  Setting up environment file...
        copy .env.example .env >nul
        echo 📝 Created .env file from .env.example
        echo.
        echo ⚠️  IMPORTANT: You need to configure your Wit.ai token!
        echo    1. Edit the .env file
        echo    2. Replace 'YOUR_TOKEN_HERE' with your actual Wit.ai token
        echo    3. Get your token from: https://wit.ai/ → Settings → API Details
        echo.
        pause
    ) else (
        echo ❌ Error: .env.example file not found
        pause
        exit /b 1
    )
) else (
    echo ⚙️  Environment file (.env) already exists
)

echo 🚀 Starting the application...
echo.
echo 📍 The app will be available at: http://localhost:8080
echo 🔧 Use the 'Debug Info' button in the app if you encounter issues
echo 🛑 Press Ctrl+C to stop the server
echo.

REM Run the application
python app.py

pause
