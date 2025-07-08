#!/bin/bash

# Wit.ai Text-to-Speech App - Test Runner Script
# This script runs the unit tests with various options

set -e  # Exit on any error

echo "🧪 Wit.ai Text-to-Speech App - Test Runner"
echo "==========================================="

# Check if Python is available
if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null; then
    echo "❌ Error: Python is not installed or not in PATH"
    echo "Please install Python 3.7+ and try again"
    exit 1
fi

# Use python3 if available, otherwise python
PYTHON_CMD="python3"
if ! command -v python3 &> /dev/null; then
    PYTHON_CMD="python"
fi

# Activate virtual environment if it exists
if [ -d ".venv" ]; then
    echo "🔧 Activating virtual environment..."
    source .venv/bin/activate
else
    echo "⚠️  Warning: No virtual environment found. Please run ./run.sh first to set up the environment."
fi

# Install test dependencies if not already installed
if ! python -c "import pytest" &> /dev/null; then
    echo "📥 Installing test dependencies..."
    pip install -r test-requirements.txt > /dev/null 2>&1
    echo "✅ Test dependencies installed"
fi

# Parse command line arguments
COVERAGE=false
VERBOSE=false
HTML_REPORT=false
SPECIFIC_TEST=""

while [[ $# -gt 0 ]]; do
    case $1 in
        -c|--coverage)
            COVERAGE=true
            shift
            ;;
        -v|--verbose)
            VERBOSE=true
            shift
            ;;
        -h|--html)
            HTML_REPORT=true
            COVERAGE=true  # HTML report requires coverage
            shift
            ;;
        -t|--test)
            SPECIFIC_TEST="$2"
            shift
            shift
            ;;
        --help)
            echo "Usage: $0 [OPTIONS]"
            echo ""
            echo "Options:"
            echo "  -c, --coverage     Run tests with coverage report"
            echo "  -v, --verbose      Run tests in verbose mode"
            echo "  -h, --html         Generate HTML coverage report"
            echo "  -t, --test <name>  Run specific test (e.g., test_app.py or TestIndexRoute)"
            echo "  --help             Show this help message"
            echo ""
            echo "Examples:"
            echo "  $0                           # Run all tests"
            echo "  $0 -c                        # Run tests with coverage"
            echo "  $0 -v                        # Run tests verbosely"
            echo "  $0 -c -h                     # Run tests with HTML coverage report"
            echo "  $0 -t test_app.py            # Run specific test file"
            echo "  $0 -t TestIndexRoute         # Run specific test class"
            exit 0
            ;;
        *)
            echo "Unknown option $1"
            echo "Use --help for usage information"
            exit 1
            ;;
    esac
done

# Build pytest command
PYTEST_CMD="python -m pytest"

if [ "$SPECIFIC_TEST" != "" ]; then
    PYTEST_CMD="$PYTEST_CMD tests/ -k $SPECIFIC_TEST"
else
    PYTEST_CMD="$PYTEST_CMD tests/"
fi

if [ "$VERBOSE" = true ]; then
    PYTEST_CMD="$PYTEST_CMD -v"
fi

if [ "$COVERAGE" = true ]; then
    PYTEST_CMD="$PYTEST_CMD --cov=app --cov-report=term-missing"
    
    if [ "$HTML_REPORT" = true ]; then
        PYTEST_CMD="$PYTEST_CMD --cov-report=html"
    fi
fi

echo "🚀 Running tests..."
echo "Command: $PYTEST_CMD"
echo ""

# Run the tests
eval $PYTEST_CMD

# Show additional info if coverage was run
if [ "$COVERAGE" = true ]; then
    echo ""
    echo "📊 Coverage Analysis Complete"
    
    if [ "$HTML_REPORT" = true ]; then
        echo "📄 HTML coverage report generated in: htmlcov/"
        echo "   Open htmlcov/index.html in your browser to view detailed coverage"
    fi
fi

echo ""
echo "✅ Test run complete!"
