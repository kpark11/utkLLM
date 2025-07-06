#!/bin/bash

# Quick Virtual Environment Activation
# Activates .venv if it exists

VENV_NAME=".venv"

if [ ! -d "$VENV_NAME" ]; then
    echo "Virtual environment not found. Run ./create_venv.sh first."
    exit 1
fi

source $VENV_NAME/bin/activate
echo "Virtual environment activated!"
echo "Python: $(which python)"
echo "To deactivate: deactivate"
