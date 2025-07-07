# HOWTO AI Dev Tools

A comprehensive collection of developer tutorials and how-to guides for essential tools and technologies. This repository contains practical, hands-on tutorials designed to help developers quickly learn and master various development tools.

## 📚 Available Tutorials

### Core Development Tools

- **[Git](tools/howto_git.MD)** - Version control system tutorial covering basics to advanced workflows
- **[Bash](tools/howto_bash.MD)** - Command line and shell scripting essentials
- **[Docker](tools/howto_docker.MD)** - Containerization from basics to production deployment
- **[VS Code](tools/howto_VsCode.MD)** - Code editor setup, extensions, and productivity tips

### Programming & APIs

- **[Python](tools/howto_python.MD)** - Complete Python tutorial with virtual environments and best practices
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
│       ├── api_streaming.py     # Streaming responses
│       ├── embeddings.py    # Text embeddings
│       └── README.md        # API usage guide
└── README.md                # This file
```

## 🎯 What You'll Learn

Each tutorial covers:

- **Installation & Setup** - Get up and running quickly
- **Essential Concepts** - Core principles and terminology
- **Practical Examples** - Real-world scenarios and use cases
- **Best Practices** - Industry standards and recommendations
- **Troubleshooting** - Common issues and solutions
- **Advanced Topics** - Going beyond the basics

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
  - Python - Programming Language
  - REST APIs - Web Services
- ✅ **Examples/Workflows**

  - JupyterHub Virtual Environment Setup
  - My-GPT Full Stack Application (Frontend + Backend)
  - Ollama API Integration Examples
  - Development Automation Scripts
  - Requirements Management Tools

### Future Topics (Under Consideration)

- **Advanced Examples**
  - My-GPT with Database Integration
  - Docker Compose Full Stack Workflows
  - CI/CD Pipeline Examples
  - Testing Framework Setups (Frontend + Backend)
- **New Tools**
  - GPU Server/ISAAC NG
  - LLMs (Large Language Models)
  - Kubernetes
  - AWS/Cloud Services
  - Node.js/JavaScript Advanced
  - Database Management

## 🏷️ Tags

`tutorial` `howto` `development` `programming` `devops` `tools` `learning` `reference`

---

**Happy Learning!** 🚀

Start with any tutorial that interests you most, and remember - the best way to learn is by doing. Each tutorial includes hands-on examples and projects to reinforce your learning.
