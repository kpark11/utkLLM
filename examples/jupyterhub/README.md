# Virtual Environment Scripts

Simple scripts for managing Python virtual environments with JupyterHub.

## Usage

### Create virtual environment
```bash
./create_venv.sh
```

### Activate virtual environment
```bash
source .venv/bin/activate
# or
./activate.sh
```

### Remove virtual environment
```bash
./remove_venv.sh
```

### Export packages to requirements.txt
```bash
# First activate the virtual environment
source .venv/bin/activate

# Install pipreqs if not already installed
pip install pipreqs

# Generate requirements.txt based on actual imports in your code
pipreqs . --force

# Or specify a different directory
pipreqs /path/to/your/project --force
```

### Clean requirements.txt (remove system packages)
```bash
./clean_requirements.sh
```

## What each script does

- **create_venv.sh** - Creates `.venv`, installs ipykernel, adds kernel to Jupyter
- **activate.sh** - Quick activation helper
- **remove_venv.sh** - Removes `.venv`, kernel, and requirements.txt
- **clean_requirements.sh** - Removes system packages from requirements.txt
