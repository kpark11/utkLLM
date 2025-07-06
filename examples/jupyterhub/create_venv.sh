#!/bin/bash

# Simple Virtual Environment Setup
# Creates .venv and adds it to Jupyter kernels

set -e

VENV_NAME=".venv"
KERNEL_NAME="venv-$(basename $(pwd))"

echo "Creating virtual environment: $VENV_NAME"
python3 -m venv $VENV_NAME

echo "Activating virtual environment"
source $VENV_NAME/bin/activate

echo "Installing ipykernel"
pip install --upgrade pip
pip install ipykernel pipreqs

echo "Adding kernel to Jupyter"
python -m ipykernel install --user --name=$KERNEL_NAME --display-name="$KERNEL_NAME"

echo "Creating requirements.txt"
# Use pipreqs if there are Python files, otherwise create empty requirements.txt
if find . -name "*.py" -not -path "./.venv/*" | head -1 | grep -q .; then
    pipreqs . --force --ignore .venv
    echo "Generated requirements.txt using pipreqs (based on actual imports)"
else
    touch requirements.txt
    echo "Created empty requirements.txt (no Python files found)"
fi

echo "Setting up auto-activation on login"
VENV_PATH="$(pwd)"

# On macOS, we need to use .bash_profile or .zshrc depending on the shell
# Check which shell is being used
if [ -n "$ZSH_VERSION" ] || [ "$SHELL" = "/bin/zsh" ]; then
    PROFILE_FILE="$HOME/.zshrc"
    echo "Using zsh shell - adding to .zshrc"
else
    PROFILE_FILE="$HOME/.bash_profile"
    echo "Using bash shell - adding to .bash_profile"
fi

# Create profile file if it doesn't exist
if [ ! -f "$PROFILE_FILE" ]; then
    touch "$PROFILE_FILE"
    echo "Created $PROFILE_FILE"
fi

# For bash, also ensure .bashrc is sourced from .bash_profile
if [ "$PROFILE_FILE" = "$HOME/.bash_profile" ]; then
    BASHRC="$HOME/.bashrc"
    if [ ! -f "$BASHRC" ]; then
        touch "$BASHRC"
        echo "Created $BASHRC"
    fi
    
    # Add .bashrc sourcing to .bash_profile if not already there
    if ! grep -q "source.*\.bashrc" "$PROFILE_FILE" && ! grep -q "\. .*\.bashrc" "$PROFILE_FILE"; then
        echo "" >> "$PROFILE_FILE"
        echo "# Source .bashrc if it exists" >> "$PROFILE_FILE"
        echo "if [ -f ~/.bashrc ]; then" >> "$PROFILE_FILE"
        echo "    source ~/.bashrc" >> "$PROFILE_FILE"
        echo "fi" >> "$PROFILE_FILE"
        echo "Added .bashrc sourcing to $PROFILE_FILE"
    fi
    
    # Add activation commands to .bashrc
    TARGET_FILE="$BASHRC"
else
    # For zsh, add directly to .zshrc
    TARGET_FILE="$PROFILE_FILE"
fi

# Create activation commands
ACTIVATION_CMD="# Auto-activate virtual environment
cd $VENV_PATH
. $VENV_PATH/.venv/bin/activate"

# Check if already added and add if not
if ! grep -q "Auto-activate virtual environment" "$TARGET_FILE"; then
    echo "" >> "$TARGET_FILE"
    echo "$ACTIVATION_CMD" >> "$TARGET_FILE"
    echo "Added auto-activation to $TARGET_FILE"
else
    echo "Auto-activation already exists in $TARGET_FILE"
    echo "Updating path to current directory..."
    # Remove old entry and add new one
    sed -i.bak "/# Auto-activate virtual environment/,/. .venv\/bin\/activate$/d" "$TARGET_FILE" 2>/dev/null || true
    echo "" >> "$TARGET_FILE"
    echo "$ACTIVATION_CMD" >> "$TARGET_FILE"
    rm -f "$TARGET_FILE.bak" 2>/dev/null || true
    echo "Updated auto-activation path"
fi

echo "Done! Virtual environment created and kernel added."
echo "To activate now: source $VENV_NAME/bin/activate"
echo "Will auto-activate on every new terminal session"
echo "Kernel name: $KERNEL_NAME"
