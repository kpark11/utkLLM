# HOWTO AI Dev Tools

A comprehensive collection of developer tutorials and how-to guides for essential tools and technologies. This repository contains practical, hands-on tutorials designed to help developers quickly learn and master various development tools, from basic command-line operations to advanced data science and API development.

---

# 🗣️ Enhanced TTS (Text-to-Speech) Implementation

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

---

# HOWTO AI Dev Tools

A comprehensive collection of developer tutorials and how-to guides for essential tools and technologies. This repository contains practical, hands-on tutorials designed to help developers quickly learn and master various development tools, from basic command-line operations to advanced data science and API development.

## 🌟 What Makes This Different

- **Production-Ready Examples** - Not just theory, but real-world, copy-paste code
- **Advanced Techniques** - Goes beyond basics to professional development practices  
- **API Integration** - REST API calls, web services, and external integrations
- **Data Science Focus** - Statistical computing, machine learning, and visualization
- **Modern Workflows** - Docker, virtual environments, and best practices
- **Interactive Examples** - Jupyter notebooks, web APIs, and automation scripts

## 📚 Available Tutorials

### Core Development Tools

- **[Git](tools/howto_git.MD)** - Version control system tutorial covering basics to advanced workflows
- **[Bash](tools/howto_bash.MD)** - Command line and shell scripting essentials (now with `passwd` command!)
- **[Docker](tools/howto_docker.MD)** - Containerization from basics to production deployment
- **[VS Code](tools/howto_VsCode.MD)** - Code editor setup, extensions, and productivity tips

### Programming & APIs

- **[Python](tools/howto_python.MD)** - Complete Python tutorial with virtual environments, popular libraries (NumPy, pandas, matplotlib, scikit-learn), and best practices
- **[R](tools/howto_R.MD)** - Advanced R programming with data science, REST API calls, professional plotting, and production deployment
- **[REST APIs](tools/howto_REST.MD)** - RESTful API design, implementation, and testing

### Examples & Workflows

- **[JupyterHub Setup](examples/jupyterhub/)** - Virtual environment scripts for JupyterHub integration
- **[My-GPT Full Stack](examples/my-gpt/)** - Complete full stack application with frontend and backend
- **[Ollama API Examples](examples/ollama/)** - Mini code examples for calling Ollama APIs
- **[Development Workflows](examples/)** - Production-ready development setups and automation scripts

## 📁 Repository Structure

```
HOWTO_AI_Dev_Tools/
├── tools/                    # Core tutorials and guides
│   ├── howto_bash.MD        # Command line and shell scripting
│   ├── howto_docker.MD      # Containerization tutorial
│   ├── howto_git.MD         # Version control essentials
│   ├── howto_python.MD      # Python programming guide
│   ├── howto_R.MD           # R programming and data science
│   ├── howto_REST.MD        # REST API development
│   └── howto_VsCode.MD      # VS Code setup and tips
├── examples/                # Practical examples and workflows
│   ├── jupyterhub/          # JupyterHub virtual environment setup
│   │   ├── create_venv.sh   # Create and configure virtual environment
│   │   ├── activate.sh      # Quick activation script
│   │   ├── remove_venv.sh   # Clean removal script
│   │   └── clean_requirements.sh # Clean system packages
│   ├── my-gpt/              # Full stack GPT application
│   │   ├── frontend/        # React/Vue frontend
│   │   ├── backend/         # FastAPI/Node.js backend
│   │   ├── setup.sh         # Project setup script
│   │   └── README.md        # Application documentation
│   └── ollama/              # Ollama API integration examples
│       ├── basic_chat.py    # Simple chat example
│       ├── api_streaming.py        # Streaming responses
│       ├── embeddings.py    # Text embeddings
│       └── README.md        # API usage guide
└── README.md                # This file
```

## 🎯 What You'll Learn

Each tutorial covers:

- **Installation & Setup** - Get up and running quickly with step-by-step instructions
- **Essential Concepts** - Core principles and terminology explained clearly
- **Practical Examples** - Real-world scenarios and production-ready code snippets
- **Advanced Techniques** - Professional development practices and optimization
- **API Integration** - REST API calls, authentication, and external service integration
- **Data Science Tools** - Statistical analysis, visualization, and machine learning
- **Best Practices** - Industry standards, security, and maintainable code
- **Troubleshooting** - Common issues, debugging techniques, and solutions
- **Performance Optimization** - Efficient coding, parallel processing, and scaling

## 💡 Featured Advanced Content

### Python Tutorial Highlights
- **Popular Libraries**: NumPy, pandas, matplotlib, seaborn, scikit-learn
- **Web Scraping**: Beautiful Soup with real-world examples
- **API Calls**: Complete HTTP request handling with authentication
- **Virtual Environments**: Comprehensive venv setup and management
- **Data Science Stack**: Complete workflow from data loading to visualization

### R Tutorial Highlights  
- **Advanced Visualization**: Professional ggplot2 with custom themes and interactive plots
- **REST API Integration**: GET/POST requests with error handling and authentication
- **Statistical Modeling**: Regression, clustering, and machine learning with real data
- **Performance Optimization**: data.table, parallel processing, and code profiling
- **Production Deployment**: Docker containers, web APIs with Plumber, and R Markdown reports

### Bash Tutorial Highlights
- **System Administration**: Process management, permissions, and user management (`passwd` command)
- **Advanced Scripting**: Functions, error handling, and automation
- **Text Processing**: grep, sed, awk with practical examples
- **Network Operations**: SSH, SCP, and web operations

## 🚀 Quick Start

### For Tutorials

1. **Choose a topic** from the tools/ directory
2. **Follow the installation steps** in each tutorial
3. **Practice with examples** provided in each guide
4. **Build projects** using the concepts learned

### For Examples

1. **Navigate to examples/** directory
2. **Choose a workflow** (jupyterhub, my-gpt, ollama, etc.)
3. **Run the setup scripts** to get started quickly
4. **Customize** for your specific needs

### JupyterHub Virtual Environment Setup

```bash
cd examples/jupyterhub/
./create_venv.sh    # Creates .venv and adds to Jupyter
./activate.sh       # Quick activation
./remove_venv.sh    # Clean removal
```

### My-GPT Full Stack Application

```bash
cd examples/my-gpt/
./setup.sh          # Sets up full stack project
# Frontend: npm start (React/Vue)
# Backend: python main.py (FastAPI) or npm start (Node.js)
```

### Ollama API Examples

```bash
cd examples/ollama/
python basic_chat.py       # Simple chat with Ollama
python api_streaming.py        # Streaming responses
python embeddings.py       # Generate text embeddings
```

## 📖 Tutorial Structure

Each tutorial follows a consistent structure:

- **Table of Contents** - Easy navigation
- **Prerequisites** - What you need to know first
- **Step-by-step instructions** - Clear, actionable guidance
- **Code examples** - Copy-paste ready snippets
- **Projects** - Practice what you've learned
- **Resources** - Further reading and tools

## 🛠️ Prerequisites

- Basic computer literacy
- Familiarity with command line (covered in Bash tutorial)
- Text editor or IDE of choice
- Internet connection for downloading tools

## 🤝 Contributing

This is an internal ASL repository. If you'd like to:

- **Report issues** or suggest improvements
- **Add new tutorials** or expand existing ones
- **Share your experience** with these tools

Please follow standard Git workflows covered in our Git tutorial.

## 📋 Roadmap

### Current Content

- ✅ **Tools/Tutorials**

  - Git - Version Control
  - Bash - Command Line & Scripting  
  - Docker - Containerization
  - VS Code - Code Editor
  - Python - Programming Language with Data Science Libraries
  - R - Statistical Computing and Advanced Data Analysis
  - REST APIs - Web Services
- ✅ **Examples/Workflows**

  - JupyterHub Virtual Environment Setup
  - My-GPT Full Stack Application (Frontend + Backend)
  - Ollama API Integration Examples
  - Development Automation Scripts
  - Requirements Management Tools

### Future Topics (Under Consideration)

- **Advanced Programming**
  - Julia - High-performance scientific computing
  - Go - Systems programming and microservices
  - Rust - Memory-safe systems programming
  - TypeScript - Advanced JavaScript development
- **Data Science & ML**
  - TensorFlow/PyTorch - Deep learning frameworks
  - Apache Spark - Big data processing
  - Jupyter Advanced - Custom kernels and extensions
  - MLOps - Machine learning operations and deployment
- **Infrastructure & DevOps**
  - GPU Server/ISAAC NG setup and optimization
  - Kubernetes - Container orchestration
  - AWS/Cloud Services - Cloud deployment and scaling
  - CI/CD Pipelines - Automated testing and deployment
- **Advanced Examples**
  - My-GPT with Database Integration (PostgreSQL/MongoDB)
  - Docker Compose Full Stack Workflows
  - Microservices Architecture Examples
  - Testing Framework Setups (Frontend + Backend)
  - Real-time Data Processing Pipelines

## 🏷️ Tags

`tutorial` `howto` `development` `programming` `devops` `tools` `learning` `reference`

---

**Happy Learning!** 🚀

Start with any tutorial that interests you most, and remember - the best way to learn is by doing. Each tutorial includes hands-on examples and projects to reinforce your learning.
