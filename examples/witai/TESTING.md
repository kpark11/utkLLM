# Testing Guide

This document provides comprehensive information about testing the Wit.ai Text-to-Speech application.

## Overview

The application includes extensive unit tests covering all major functionality:

- **46 total tests** across 4 test modules
- **84% code coverage**
- Comprehensive error handling and edge case testing
- Integration tests for complete workflows
- Mock testing for external API dependencies

## Test Structure

```
tests/
├── __init__.py                 # Test package initialization
├── conftest.py                 # Shared test fixtures and configuration
├── test_app.py                 # Main application endpoint tests
├── test_voice_processing.py    # Voice and audio processing tests
├── test_edge_cases.py          # Edge cases and error conditions
└── test_integration.py         # Integration and workflow tests
```

## Test Categories

### 1. Core Endpoint Tests (`test_app.py`)
- **Index Route Tests**: Homepage rendering and basic functionality
- **Voices Route Tests**: Voice listing API with error handling
- **Synthesize Route Tests**: Speech synthesis with various parameters
- **Debug Route Tests**: Debug endpoint functionality
- **Configuration Tests**: App configuration and environment loading

### 2. Voice Processing Tests (`test_voice_processing.py`)
- **Voice Formatting**: Multi-locale voice formatting and display
- **Audio Processing**: Base64 encoding and different audio formats
- **Error Handling**: Network errors, timeouts, malformed responses
- **Input Validation**: Text length limits, whitespace handling

### 3. Edge Case Tests (`test_edge_cases.py`)
- **API Error Responses**: JSON and non-JSON error handling
- **Authentication Issues**: Missing or invalid tokens
- **Special Characters**: Unicode text and emoji support
- **Boundary Conditions**: Character limits and edge values

### 4. Integration Tests (`test_integration.py`)
- **Complete Workflows**: End-to-end voice selection and synthesis
- **Error Recovery**: Graceful degradation and fallback mechanisms
- **Application Configuration**: Full app setup and integration

## Running Tests

### Quick Start
```bash
# Run all tests
./run_tests.sh

# Run with coverage
./run_tests.sh --coverage

# Run with HTML coverage report
./run_tests.sh --coverage --html

# Run specific test file
./run_tests.sh --test test_app.py

# Run specific test class
./run_tests.sh --test TestVoicesRoute

# Run tests verbosely
./run_tests.sh --verbose
```

### Manual Testing
```bash
# Activate virtual environment
source .venv/bin/activate

# Install test dependencies
pip install -r test-requirements.txt

# Run all tests
python -m pytest tests/

# Run with coverage
python -m pytest tests/ --cov=app --cov-report=html

# Run specific test
python -m pytest tests/test_app.py::TestIndexRoute::test_index_route_returns_200
```

## Test Configuration

### Environment Variables
Tests use a mock token (`test_token_12345`) to avoid requiring real API credentials.

### Mocking Strategy
- **External APIs**: All Wit.ai API calls are mocked using `unittest.mock`
- **Network Requests**: Complete request/response cycle simulation
- **Error Conditions**: Simulated network failures and API errors

### Fixtures (`conftest.py`)
- `client`: Flask test client for HTTP requests
- `mock_env_token`: Environment variable mocking
- `sample_audio_data`: Mock binary audio data
- `sample_voices_response`: Mock API response data
- `mock_successful_synthesis_response`: Successful synthesis mock
- `mock_successful_voices_response`: Successful voices API mock

## Coverage Analysis

Current coverage: **84%** (46/46 tests passing)

### Covered Areas
- ✅ All main endpoints (`/`, `/voices`, `/synthesize`, `/debug`)
- ✅ Error handling and validation
- ✅ Voice formatting and processing
- ✅ Audio encoding and format handling
- ✅ API integration with mocking
- ✅ Configuration loading
- ✅ Unicode and special character support

### Missing Coverage (16%)
The uncovered lines are primarily:
- Logging statements and debug output
- Error handling for extremely rare edge cases
- Some fallback error messages
- Main execution block (`if __name__ == '__main__'`)

### Viewing Coverage Report
```bash
# Generate HTML coverage report
./run_tests.sh --coverage --html

# Open in browser
open htmlcov/index.html
```

## Test Data and Scenarios

### Mock Voice Data
```python
{
    "en_US": [
        {
            "name": "wit$Rebecca",
            "locale": "en_US",
            "gender": "female",
            "styles": ["default", "soft", "formal", "fast", "projected"],
            "supported_features": ["style", "pitch", "speed", "sfx"]
        }
    ]
}
```

### Test Scenarios Covered
1. **Happy Path**: Successful voice fetching and synthesis
2. **Authentication Errors**: Invalid/missing tokens
3. **Network Issues**: Timeouts, connection errors
4. **Invalid Input**: Empty text, oversized text, malformed JSON
5. **API Failures**: Non-200 status codes, invalid responses
6. **Unicode Support**: International characters, emojis
7. **Audio Formats**: WAV, MP3, PCM format handling
8. **Fallback Behavior**: Default voices when API fails

## Continuous Integration

### GitHub Actions
The project includes a GitHub Actions workflow (`.github/workflows/test.yml`) that:
- Runs tests on Python 3.8-3.12
- Generates coverage reports
- Uploads coverage to Codecov
- Includes basic linting with flake8

### Local CI Simulation
```bash
# Run the same checks as CI
pip install flake8
flake8 . --count --select=E9,F63,F7,F82 --show-source --statistics
python -m pytest tests/ --cov=app --cov-report=xml
```

## Best Practices

### When Adding New Tests
1. **Use descriptive test names** that explain what is being tested
2. **Follow the AAA pattern** (Arrange, Act, Assert)
3. **Mock external dependencies** to ensure reliable, fast tests
4. **Test both success and failure cases**
5. **Include edge cases and boundary conditions**
6. **Update documentation** when adding new test categories

### Test Organization
- Group related tests in classes
- Use `setUp()` methods for common test preparation
- Share fixtures via `conftest.py` for reusability
- Keep tests focused and independent

### Debugging Failed Tests
```bash
# Run with maximum verbosity
./run_tests.sh --verbose

# Run specific failing test
./run_tests.sh --test test_name --verbose

# Use pytest debugging
python -m pytest tests/test_app.py::TestIndexRoute::test_failing_test -vvv -s
```

## Performance Considerations

- **Test Speed**: All tests complete in ~0.7 seconds
- **Mock Usage**: No real API calls, ensuring fast execution
- **Parallel Testing**: Can be run in parallel with `pytest-xdist`
- **Memory Usage**: Minimal memory footprint with proper cleanup

## Future Enhancements

### Potential Additions
1. **Performance Tests**: Load testing for concurrent requests
2. **Security Tests**: Input sanitization and injection testing
3. **Browser Tests**: Selenium tests for frontend interaction
4. **API Contract Tests**: Schema validation for Wit.ai responses
5. **Stress Tests**: High-volume synthesis requests

### Test Improvement Areas
1. **Property-Based Testing**: Using Hypothesis for input generation
2. **Database Testing**: If persistence is added
3. **Authentication Testing**: When user auth is implemented
4. **Caching Tests**: If caching layer is added

This comprehensive test suite ensures the reliability and maintainability of the Wit.ai Text-to-Speech application while providing confidence for future development and refactoring.
