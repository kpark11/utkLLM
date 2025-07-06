#!/bin/bash

# Test runner script for CI/CD pipelines
# This script runs tests in Docker containers and collects results

set -e  # Exit on any error

echo "🚀 Starting test suite for My GPT application..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    local color=$1
    local message=$2
    echo -e "${color}${message}${NC}"
}

# Create test results directory
mkdir -p test-results

# Function to run backend tests
run_backend_tests() {
    print_status $YELLOW "🔧 Running backend tests..."
    
    if docker compose -f docker-compose.test.yml up --build backend-test --abort-on-container-exit; then
        print_status $GREEN "✅ Backend tests passed!"
        echo "backend-tests: PASSED" >> test-results/summary.txt
        return 0
    else
        print_status $RED "❌ Backend tests failed!"
        echo "backend-tests: FAILED" >> test-results/summary.txt
        return 1
    fi
}

# Function to run frontend tests
run_frontend_tests() {
    print_status $YELLOW "🎨 Running frontend tests..."
    
    if docker compose -f docker-compose.test.yml up --build frontend-test --abort-on-container-exit; then
        print_status $GREEN "✅ Frontend tests passed!"
        echo "frontend-tests: PASSED" >> test-results/summary.txt
        return 0
    else
        print_status $RED "❌ Frontend tests failed!"
        echo "frontend-tests: FAILED" >> test-results/summary.txt
        return 1
    fi
}

# Function to cleanup
cleanup() {
    print_status $YELLOW "🧹 Cleaning up test containers..."
    docker compose -f docker-compose.test.yml down -v || true
}

# Set trap to cleanup on exit
trap cleanup EXIT

# Initialize test results
echo "Test Results Summary" > test-results/summary.txt
echo "===================" >> test-results/summary.txt
echo "Timestamp: $(date)" >> test-results/summary.txt
echo "" >> test-results/summary.txt

# Run tests
backend_result=0
frontend_result=0

# Check if specific test type is requested
case "$1" in
    "backend")
        run_backend_tests || backend_result=1
        ;;
    "frontend")
        run_frontend_tests || frontend_result=1
        ;;
    *)
        # Run all tests
        run_backend_tests || backend_result=1
        run_frontend_tests || frontend_result=1
        ;;
esac

# Generate final report
echo "" >> test-results/summary.txt
if [ $backend_result -eq 0 ] && [ $frontend_result -eq 0 ]; then
    print_status $GREEN "🎉 All tests passed!"
    echo "OVERALL: PASSED" >> test-results/summary.txt
    exit 0
else
    print_status $RED "💥 Some tests failed!"
    echo "OVERALL: FAILED" >> test-results/summary.txt
    exit 1
fi
