# HOWTO AI Dev Tools

A comprehensive collection of developer tutorials and how-to guides for essential tools and technologies. This repository contains practical, hands-on tutorials designed to help developers quickly learn and master various development tools, from basic command-line operations to advanced data science and API development.

---

## 🌟 What Makes This Different
- **Production-Ready Examples** - Not just theory, but real-world, copy-paste code
- **Advanced Techniques** - Goes beyond basics to professional development practices
- **API Integration** - REST API calls, web services, and external integrations
- **Data Science Focus** - Statistical computing, machine learning, and visualization
- **Modern Workflows** - Docker, virtual environments, and best practices
- **Interactive Examples** - Jupyter notebooks, web APIs, and automation scripts

---

## 📚 Tutorials & Guides

### Core Development Tools
- **[Git](tools/howto_git.MD)**
- **[Bash](tools/howto_bash.MD)**
- **[Docker](tools/howto_docker.MD)**
- **[VS Code](tools/howto_VsCode.MD)**
- **[Python](tools/howto_python.MD)**
- **[R](tools/howto_R.MD)**
- **[REST APIs](tools/howto_REST.MD)**

---

## 🧑‍💻 Examples & Workflows

### Directory Structure
```
examples/
├── HOWTO_ASL_Workshop/        # ASL workshop (Git submodule)
├── RAG_Workshop_Repo/         # RAG workshop
├── jupyterhub/                # JupyterHub setup
├── my-gpt/                    # My-GPT app (TTS, AI, etc.)
├── ollama/                    # Ollama integration
├── witai/                     # WitAI TTS app
└── requirements.txt           # Example requirements
```

### Workflows
- `.github/workflows/my-gpt-ci.yml`: CI/CD for My-GPT (build, test, deploy)
- `.github/workflows/witai-ci.yml`: CI/CD for WitAI (build, test, deploy)

### Quick Start
- **Clone with submodules:**
  ```bash
  git clone --recurse-submodules https://github.com/ILABUTK/HOWTO_AI_Dev_Tools.git
  ```
- **Update submodules:**
  ```bash
  git submodule update --init --recursive
  ```
- **Run My-GPT locally:**
  ```bash
  cd examples/my-gpt
  ./run.sh
  ```
- **Run WitAI locally:**
  ```bash
  cd examples/witai
  ./run.sh
  ```
- **Use HOWTO_ASL_Workshop materials:**
  ```bash
  cd examples/HOWTO_ASL_Workshop
  # See README in submodule for details
  ```

---

## 🗣️ Enhanced TTS (Text-to-Speech) Implementation (My-GPT)

### Overview
The My-GPT application has been enhanced with advanced AI-powered text-to-speech capabilities, providing multiple voice options from leading AI providers.

### Features Added
- Multiple TTS Providers: Browser, OpenAI, Azure, ElevenLabs
- Smart Provider Selection & Fallbacks
- Voice Customization & Preferences
- Enhanced Settings UI

### Backend & Frontend Changes
- `backend/tts_service.py`: Comprehensive TTS service
- `frontend/src/services/ttsService.js`: Enhanced TTS service class
- New API endpoints for each provider

### Usage
- Configure API keys in `.env`
- Select provider and voice in settings
- Use modular TTS service in frontend code

---

## 📦 Submodules

This repository uses Git submodules to include additional projects:
- `examples/HOWTO_ASL_Workshop`: [HOWTO_ASL_Workshop](https://github.com/ILABUTK/HOWTO_ASL_Workshop)

### Submodule Commands
- **Clone with submodules:**
  ```bash
  git clone --recurse-submodules https://github.com/ILABUTK/HOWTO_AI_Dev_Tools.git
  ```
- **Update submodules:**
  ```bash
  git submodule update --init --recursive
  ```
- **Update a submodule:**
  ```bash
  cd examples/HOWTO_ASL_Workshop
  git pull origin main
  ```
- **Add a new submodule:**
  ```bash
  git submodule add <repo_url> <path>
  ```

---

## 📖 Tutorial Structure
- Table of Contents
- Prerequisites
- Step-by-step instructions
- Code examples
- Projects
- Resources

## 🛠️ Prerequisites
- Basic computer literacy
- Familiarity with command line
- Text editor or IDE
- Internet connection

## 🤝 Contributing
- Report issues or suggest improvements
- Add new tutorials or expand existing ones
- Share your experience

## 📋 Roadmap
- Current content: Git, Bash, Docker, VS Code, Python, R, REST APIs, JupyterHub, My-GPT, Ollama, Automation Scripts
- Future topics: Julia, Go, Rust, TypeScript, TensorFlow, Spark, MLOps, Kubernetes, AWS, CI/CD, Advanced Examples

## 🏷️ Tags
`tutorial` `howto` `development` `programming` `devops` `tools` `learning` `reference`

---

**Happy Learning!** 🚀

Start with any tutorial that interests you most, and remember - the best way to learn is by doing. Each tutorial includes hands-on examples and projects to reinforce your learning.
