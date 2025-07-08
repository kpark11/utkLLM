# Wit.ai Text-to-Speech App

A modern web application that converts text to natural-sounding speech using the Wit.ai API with dynamic voice discovery and comprehensive error handling.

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
├── .env               # Your Wit.ai token (private)
├── .env.example       # Example environment file
├── README.md          # This documentation
├── run.sh             # Quick start script (Linux/macOS)
├── run.bat            # Quick start script (Windows)
└── templates/
    └── index.html     # Web interface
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

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly using the debug tools
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Built with [Wit.ai](https://wit.ai/) Speech Synthesis API
- Uses Flask web framework
- Responsive design with modern CSS
