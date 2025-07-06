#!/bin/bash

# Remove Virtual Environment and Kernel
# Cleans up .venv and removes kernel from Jupyter

VENV_NAME=".venv"
KERNEL_NAME="venv-$(basename $(pwd))"

echo "Removing virtual environment: $VENV_NAME"
rm -rf $VENV_NAME

echo "Removing kernel: $KERNEL_NAME"
jupyter kernelspec remove $KERNEL_NAME -f 2>/dev/null || echo "Kernel not found"

echo "Removing requirements.txt"
rm -f requirements.txt

echo "Removing auto-activation from shell profile"

# Check which shell and profile files to clean
if [ -n "$ZSH_VERSION" ] || [ "$SHELL" = "/bin/zsh" ]; then
    PROFILE_FILE="$HOME/.zshrc"
    FILES_TO_CHECK=("$PROFILE_FILE")
else
    PROFILE_FILE="$HOME/.bash_profile"
    BASHRC="$HOME/.bashrc"
    FILES_TO_CHECK=("$BASHRC" "$PROFILE_FILE")
fi

# Remove auto-activation from all relevant files
for file in "${FILES_TO_CHECK[@]}"; do
    if [ -f "$file" ]; then
        # Check if auto-activation exists
        if grep -q "Auto-activate virtual environment" "$file"; then
            # Remove the auto-activation block
            sed -i.bak "/# Auto-activate virtual environment/,/. .*\.venv\/bin\/activate$/d" "$file" 2>/dev/null || true
            # Remove backup file
            rm -f "$file.bak" 2>/dev/null || true
            echo "Removed auto-activation from $file"
        else
            echo "No auto-activation found in $file"
        fi
    else
        echo "$file does not exist"
    fi
done

echo "Cleanup complete!"
echo "You may need to restart your terminal or run 'source ~/.bashrc'"
