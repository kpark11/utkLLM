# Wit.ai Text-to-Speech App

[![Tests](https://github.com/ilabutk/witai-tts/workflows/Tests/badge.svg)](https://github.com/your-username/witai-tts/actions)
[![Coverage](https://img.shields.io/badge/coverage-84%25-green.svg)](./htmlcov/index.html)
[![Python](https://img.shields.io/badge/python-3.8%2B-blue.svg)](https://python.org)

A modern web application that converts text to natural-sounding speech using the Wit.ai API with dynamic voice discovery and comprehensive error handling.


![1752203676673](image/README/1752203676673.png)

## Table of Contents

- [Features](#features)
- [Setup](#setup)
  - [Quick Start](#quick-start-recommended)
  - [Manual Setup](#manual-setup)
- [Usage](#usage)
- [Voice Categories](#voice-categories)
- [Audio Formats](#audio-formats)
- [Troubleshooting](#troubleshooting)
- [API Information](#api-information)
- [Technical Architecture](#technical-architecture)
- [Development](#development)
  - [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)

## Features

- 🎤 Convert text to natural-sounding speech
- 🎯 **30+ Dynamic Voice Options** (automatically loaded from Wit.ai API)
- 🌍 **Multi-locale Support** (US, Canadian, British English)
- 🎵 Support for multiple audio formats (WAV, MP3, PCM)
- 📱 Responsive design that works on all devices
- ⚡ Real-time character counting (280 char limit)
- 💾 Download generated audio files
- 🔧 **Built-in Debug Tools** for troubleshooting
- 📊 **Detailed Error Logging** for development
- 🔄 **Automatic Fallback** for reliability
- 🧪 **Comprehensive Test Suite** (46 tests, 84% coverage)
- 🚀 **CI/CD Ready** with GitHub Actions

## Setup

### Quick Start (Recommended)

**Linux/macOS:**
```bash
./run.sh
```

**Windows:**
```cmd
run.bat
```

The quick start script will automatically:
- Create a virtual environment
- Install all dependencies
- Set up the environment file
- Start the application

### Manual Setup

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Configure Wit.ai token:**
   - Copy `.env.example` to `.env`
   - Get your token from [https://wit.ai/](https://wit.ai/)
     1. Create an account and app at Wit.ai
     2. Go to Settings → API Details
     3. Copy the "Server Access Token"
   - Update the `WIT_AI_TOKEN` in your `.env` file

3. **Run the application:**
   ```bash
   python app.py
   ```

4. **Open your browser:**
   Navigate to `http://localhost:8080`

## Prod:
- `m3.viridian.ise.utk.edu`

## Usage

1. Enter your text (max 280 characters)
2. Choose from **30+ available voices** (automatically loaded)
3. Select your preferred audio format (WAV, MP3, or PCM)
4. Click "Generate Speech"
5. Listen to the generated audio or download it
6. Use the "🔧 Debug Info" button if you encounter issues

## Voice Categories

The app automatically discovers and loads all available voices from your Wit.ai app:

### 🇺🇸 US English (23 voices)
- **Standard**: Rebecca, Charlie, Cooper, Cody, Connor, etc.
- **Character**: Vampire, Prospector, Overconfident, Disaffected
- **Accent/Style**: Surfer, Southern Accent, Hollywood, Trendy
- **Cartoon**: Cartoon Baby, Cartoon Kid, Cartoon Villain

### 🇨🇦 Canadian English (2 voices)
- Rosie, Colin

### 🇬🇧 British English (5 voices)
- Pirate, British Butler, Whimsical, Wizard, Cockney Accent

## Audio Formats

- **WAV**: High quality, larger file size (recommended for quality)
- **MP3**: Compressed, smaller file size (good for sharing)
- **PCM**: Raw audio data (for development/processing)

## Troubleshooting

### Debug Tools
- Click the "🔧 Debug Info" button to:
  - Test API connectivity
  - View available voices for your app
  - Check configuration status
  - See detailed error information

### Common Issues
- **"Bad value: voice" error**: Voice not available for your app (debug tool shows compatible voices)
- **Network errors**: Check internet connection and API status
- **Empty voice list**: API connection issue (check token and debug info)

### Logs
The app provides detailed console logging for development:
- Request/response details
- Voice loading process
- Error diagnostics
- API connectivity status

## API Information

### Endpoints Used
- **Synthesis**: `https://api.wit.ai/synthesize?v=20240304`
- **Voices**: `https://api.wit.ai/voices?v=20240304`

### Limits
- Maximum text length: 280 characters (excluding SSML tags)
- Rate limit: 240 requests per minute per user, 60 per app
- Supported languages: English only (en_US, en_CA, en_GB)
- SSML support available

## Technical Architecture

### Backend (Flask)
- Dynamic voice discovery via Wit.ai API
- Base64 audio encoding for web transfer
- Comprehensive error handling and logging
- Environment-based configuration
- RESTful API endpoints

### Frontend (HTML/CSS/JS)
- Responsive design with modern UI
- Real-time character counting
- Audio playback and download
- Error display and debugging
- Dynamic voice loading

### File Structure
```
witai/
├── app.py              # Flask backend server
├── requirements.txt    # Python dependencies  
├── test-requirements.txt # Testing dependencies
├── .env               # Your Wit.ai token (private)
├── .env.example       # Example environment file
├── README.md          # This documentation
├── TESTING.md         # Detailed testing guide
├── pytest.ini        # Test configuration
├── run.sh             # Quick start script (Linux/macOS)
├── run.bat            # Quick start script (Windows)
├── run_tests.sh       # Test runner script
├── .github/workflows/ # CI/CD configuration
├── templates/
│   └── index.html     # Web interface
└── tests/             # Comprehensive test suite
    ├── test_app.py    # Main endpoint tests
    ├── test_voice_processing.py # Voice/audio tests
    ├── test_edge_cases.py # Edge case tests
    ├── test_integration.py # Integration tests
    └── conftest.py    # Test fixtures
```

## Development

### Environment Setup
```bash
# Create virtual environment (recommended)
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env
# Edit .env with your Wit.ai token
```

### Running in Development
```bash
# Start the development server
python app.py

# The app runs on http://localhost:8080
# Debug mode is enabled by default
```

### API Testing
```bash
# Test voices API directly
curl -XGET 'https://api.wit.ai/voices?v=20240304' \
    -H "Authorization: Bearer YOUR_TOKEN"

# Test synthesis API
curl -XPOST 'https://api.wit.ai/synthesize?v=20240304' \
    -H "Authorization: Bearer YOUR_TOKEN" \
    -H "Content-Type: application/json" \
    -H "Accept: audio/wav" \
    -d '{"q": "Hello world", "voice": "wit$Rebecca"}' \
    -o test.wav
```

### Testing

The application includes comprehensive unit tests with 84% code coverage.

#### Quick Testing
```bash
# Run all tests
./run_tests.sh

# Run with coverage report
./run_tests.sh --coverage

# Run with HTML coverage report
./run_tests.sh --coverage --html

# Run specific test
./run_tests.sh --test test_app.py

# Get help with all options
./run_tests.sh --help
```

#### Test Features
- **46 total tests** across 4 test modules
- **84% code coverage** with detailed reporting
- Complete API mocking (no real API calls needed)
- Edge case and error condition testing
- Integration tests for full workflows
- Unicode and special character support testing
- Continuous Integration with GitHub Actions
- Cross-platform test runner script

#### Test Structure
```
tests/
├── test_app.py              # Main endpoint tests
├── test_voice_processing.py # Voice and audio processing
├── test_edge_cases.py       # Edge cases and errors
├── test_integration.py      # Integration workflows
└── conftest.py             # Test fixtures
```

#### Manual Testing
```bash
# Install test dependencies
pip install -r test-requirements.txt

# Run tests with pytest
python -m pytest tests/ --cov=app --cov-report=html

# View coverage report
open htmlcov/index.html
```

For detailed testing information, see [TESTING.md](TESTING.md).

## Production Deployment

For production, use Gunicorn (or another WSGI server) instead of Flask's built-in server:

```bash
# Quick production start (Linux/macOS):
./run.sh prod

# Or manually:
gunicorn -w 4 -b 0.0.0.0:8080 app:app
```

- Gunicorn is installed via `requirements.txt`.
- The `run.sh` script will use Gunicorn if you pass `prod` as an argument.
- Do not use Flask's built-in server in production.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. **Run the test suite**: `./run_tests.sh --coverage`
5. Test thoroughly using the debug tools
6. Submit a pull request

All pull requests should maintain or improve the current test coverage (84%+).

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Built with [Wit.ai](https://wit.ai/) Speech Synthesis API
- Uses Flask web framework
- Responsive design with modern CSS
