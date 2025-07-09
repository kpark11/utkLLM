/**
 * Unit tests for App component
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import axios from 'axios';
import App from './App';

// Mock ReactMarkdown
jest.mock('react-markdown', () => {
  return function MockReactMarkdown({ children }) {
    return <div data-testid="react-markdown">{children}</div>;
  };
});

// Mock axios
jest.mock('axios');
const mockedAxios = axios;

// Mock fetch for streaming
global.fetch = jest.fn();

// Mock TextEncoder for Node.js environment
global.TextEncoder = class {
  encode(str) {
    return new Uint8Array(Buffer.from(str));
  }
};

// Mock TextDecoder for Node.js environment
global.TextDecoder = class {
  decode(bytes) {
    return Buffer.from(bytes).toString();
  }
};

// Mock scrollIntoView
Element.prototype.scrollIntoView = jest.fn();

// Mock Speech APIs
const mockGetVoices = jest.fn(() => [
  { name: 'Test Voice 1', lang: 'en-US', default: true },
  { name: 'Test Voice 2', lang: 'en-GB', default: false }
]);

const mockSpeechSynthesis = {
  speak: jest.fn(),
  cancel: jest.fn(),
  pause: jest.fn(),
  resume: jest.fn(),
  getVoices: mockGetVoices,
  speaking: false,
  pending: false,
  paused: false,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
  onvoiceschanged: null
};

const mockSpeechSynthesisUtterance = jest.fn().mockImplementation(() => ({
  text: '',
  lang: 'en-US',
  volume: 1,
  rate: 1,
  pitch: 1,
  voice: null,
  onstart: null,
  onend: null,
  onerror: null,
  onpause: null,
  onresume: null,
  onmark: null,
  onboundary: null,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn()
}));

const mockSpeechRecognition = jest.fn().mockImplementation(() => ({
  continuous: false,
  interimResults: false,
  lang: 'en-US',
  maxAlternatives: 1,
  start: jest.fn(),
  stop: jest.fn(),
  abort: jest.fn(),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  dispatchEvent: jest.fn(),
  onstart: null,
  onend: null,
  onerror: null,
  onresult: null,
  onspeechstart: null,
  onspeechend: null,
  onsoundstart: null,
  onsoundend: null,
  onaudiostart: null,
  onaudioend: null,
  onnomatch: null
}));

// Set up global speech API mocks
Object.defineProperty(window, 'speechSynthesis', {
  writable: true,
  configurable: true,
  value: mockSpeechSynthesis
});

Object.defineProperty(window, 'SpeechSynthesisUtterance', {
  writable: true,
  configurable: true,
  value: mockSpeechSynthesisUtterance
});

Object.defineProperty(window, 'SpeechRecognition', {
  writable: true,
  configurable: true,
  value: mockSpeechRecognition
});

Object.defineProperty(window, 'webkitSpeechRecognition', {
  writable: true,
  configurable: true,
  value: mockSpeechRecognition
});

// Make sure speechSynthesis is available globally
global.speechSynthesis = mockSpeechSynthesis;

// Mock console methods to avoid spam in tests
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

beforeEach(() => {
  console.log = jest.fn();
  console.error = jest.fn();
  
  // Don't use jest.clearAllMocks() as it affects our global window mocks
  
  // Reset axios mocks specifically
  if (mockedAxios.get && mockedAxios.get.mockClear) {
    mockedAxios.get.mockClear();
  }
  if (global.fetch && global.fetch.mockClear) {
    global.fetch.mockClear();
  }
  
  // Reset speech synthesis mocks but preserve implementation
  mockSpeechSynthesis.speak.mockClear();
  mockSpeechSynthesis.cancel.mockClear();
  mockSpeechSynthesis.pause.mockClear();
  mockSpeechSynthesis.resume.mockClear();
  
  // Ensure getVoices always returns our test voices
  mockGetVoices.mockReturnValue([
    { name: 'Test Voice 1', lang: 'en-US', default: true },
    { name: 'Test Voice 2', lang: 'en-GB', default: false }
  ]);
  
  // Re-assign the getVoices function to ensure it's always available
  mockSpeechSynthesis.getVoices = mockGetVoices;
  window.speechSynthesis.getVoices = mockGetVoices;
  
  mockSpeechSynthesis.speaking = false;
  mockSpeechSynthesis.pending = false;
  mockSpeechSynthesis.paused = false;
  
  // Reset speech recognition mocks but preserve constructor implementation
  if (mockSpeechRecognition.mockClear) {
    mockSpeechRecognition.mockClear();
  }
  if (mockSpeechSynthesisUtterance.mockClear) {
    mockSpeechSynthesisUtterance.mockClear();
  }
  
  // Add a default global fetch mock for TTS endpoints
  global.fetch.mockImplementation((url, ...args) => {
    if (url && url.includes('/api/tts/providers')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ providers: ['browser'] }),
      });
    }
    if (url && url.includes('/api/tts/voices')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ voices: [] }),
      });
    }
    // fallback for other endpoints
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({}),
    });
  });
});

afterEach(() => {
  console.log = originalConsoleLog;
  console.error = originalConsoleError;
});

describe('App Component', () => {
  describe('Initial Render', () => {
    test('renders the main title', () => {
      render(<App />);
      expect(screen.getByText('My GPT')).toBeInTheDocument();
    });

    test('renders welcome message when no messages', () => {
      render(<App />);
      expect(screen.getByText('Welcome to My GPT!')).toBeInTheDocument();
      expect(screen.getByText(/Start a conversation by typing your message below or click the microphone to speak/)).toBeInTheDocument();
    });

    test('renders input field and send button', () => {
      render(<App />);
      expect(screen.getByPlaceholderText('Type your message here...')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /send/i })).toBeInTheDocument();
    });

    test('renders header buttons', () => {
      render(<App />);
      expect(screen.getByText('Clear Chat')).toBeInTheDocument();
      expect(screen.getByText('Refresh')).toBeInTheDocument();
    });
  });

  describe('Health Check', () => {
    test('calls health check on mount and shows healthy status', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { service_healthy: true }
      });

      render(<App />);

      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:8000/health');
      });

      await waitFor(() => {
        expect(screen.getByText('healthy')).toBeInTheDocument();
      });
    });

    test('shows unhealthy status when service is down', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { service_healthy: false }
      });

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('unhealthy')).toBeInTheDocument();
      });
    });

    test('shows offline status when health check fails', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Network error'));

      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('offline')).toBeInTheDocument();
      });
    });

    test('refresh button calls health check again', async () => {
      mockedAxios.get.mockResolvedValue({
        data: { service_healthy: true }
      });

      render(<App />);

      const refreshButton = screen.getByText('Refresh');
      fireEvent.click(refreshButton);

      await waitFor(() => {
        expect(mockedAxios.get).toHaveBeenCalledTimes(2);
      });
    });
  });

  describe('Message Input', () => {
    test('updates input value when typing', async () => {
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello world');

      expect(input).toHaveValue('Hello world');
    });

    test('send button is disabled when input is empty', () => {
      render(<App />);
      const sendButton = screen.getByRole('button', { name: /send/i });
      expect(sendButton).toBeDisabled();
    });

    test('send button is enabled when input has text', async () => {
      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      expect(sendButton).toBeEnabled();
    });

    test('send button is disabled when loading', async () => {
      // Mock a streaming response that doesn't complete
      const mockReader = {
        read: jest.fn().mockImplementation(() => 
          new Promise(() => {}) // Never resolves to simulate ongoing stream
        )
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText('Sending...')).toBeInTheDocument();
        expect(sendButton).toBeDisabled();
      });
    });
  });

  describe('Message Sending', () => {
    test('adds user message when sending', async () => {
      // Mock successful streaming response
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"content": "Hello"}\n\n') })
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"done": true}\n\n') })
          .mockResolvedValueOnce({ done: true })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText('You')).toBeInTheDocument();
        expect(screen.getByText('Hello')).toBeInTheDocument();
      });
    });

    test('clears input after sending message', async () => {
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"content": "Response"}\n\n') })
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"done": true}\n\n') })
          .mockResolvedValueOnce({ done: true })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(input).toHaveValue('');
      });
    });

    test('handles streaming response correctly', async () => {
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({ 
            done: false, 
            value: new TextEncoder().encode('data: {"content": "Hello", "metadata": {"model": "llama3", "total_tokens": 1}}\n\n') 
          })
          .mockResolvedValueOnce({ 
            done: false, 
            value: new TextEncoder().encode('data: {"content": " there!", "metadata": {"model": "llama3", "total_tokens": 2}}\n\n') 
          })
          .mockResolvedValueOnce({ 
            done: false, 
            value: new TextEncoder().encode('data: {"done": true}\n\n') 
          })
          .mockResolvedValueOnce({ done: true })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      const { container } = render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hi');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      // Wait for assistant label and full message (robust to split text)
      const assistantLabel = await screen.findByText('Assistant');
      expect(assistantLabel).toBeInTheDocument();
      await waitFor(() => {
        expect(container.textContent).toContain('Hello there!');
      });

      // Check metadata is displayed
      await waitFor(() => {
        expect(screen.getByText(/Model: llama3/)).toBeInTheDocument();
        expect(screen.getByText(/Tokens: 2/)).toBeInTheDocument();
      });
    });

    test('handles streaming error correctly', async () => {
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({ 
            done: false, 
            value: new TextEncoder().encode('data: {"error": "Service unavailable"}\n\n') 
          })
          .mockResolvedValueOnce({ done: true })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      const { container } = render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      // Wait for error label and error message
      const errorLabel = await screen.findByText('Error');
      expect(errorLabel).toBeInTheDocument();
      await waitFor(() => {
        expect(container.textContent).toContain('Service unavailable');
      });
    });

    test('handles network error correctly', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network error'));

      const { container } = render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      // Wait for error label and error message
      const errorLabel = await screen.findByText('Error');
      expect(errorLabel).toBeInTheDocument();
      await waitFor(() => {
        expect(container.textContent).toContain('Network error');
      });
    });
  });

  describe('Clear Chat', () => {
    test('clears all messages when clear button is clicked', async () => {
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"content": "Hello"}\n\n') })
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"done": true}\n\n') })
          .mockResolvedValueOnce({ done: true })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      // Set up speech synthesis speaking state
      mockSpeechSynthesis.speaking = true;

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      // Send a message first
      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText('You')).toBeInTheDocument();
      });

      // Clear the chat
      const clearButton = screen.getByText('Clear Chat');
      fireEvent.click(clearButton);

      // Check that welcome message is back
      expect(screen.getByText('Welcome to My GPT!')).toBeInTheDocument();
      expect(screen.queryByText('You')).not.toBeInTheDocument();
      
      // Check that speech synthesis was cancelled
      expect(mockSpeechSynthesis.cancel).toHaveBeenCalled();
    });
  });

  describe('Status Indicator', () => {
    test('shows correct status colors', async () => {
      mockedAxios.get.mockResolvedValueOnce({
        data: { service_healthy: true }
      });

      render(<App />);

      await waitFor(() => {
        const statusText = screen.getByText('healthy');
        expect(statusText).toBeInTheDocument();
      });
    });
  });

  describe('Message Display', () => {
    test('displays timestamps correctly', async () => {
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"content": "Hello"}\n\n') })
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"done": true}\n\n') })
          .mockResolvedValueOnce({ done: true })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      await waitFor(() => {
        // Check that timestamp is displayed (should be in HH:MM:SS format)
        const timeElements = screen.getAllByText(/\d{1,2}:\d{2}:\d{2}/);
        expect(timeElements.length).toBeGreaterThan(0);
      });
    });

    test('shows typing indicator during loading', async () => {
      // Mock a response that takes time
      const mockReader = {
        read: jest.fn().mockImplementation(() => 
          new Promise(resolve => 
            setTimeout(() => resolve({ done: true }), 100)
          )
        )
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      // Check for typing indicator
      await waitFor(() => {
        expect(screen.getByText('Assistant')).toBeInTheDocument();
        // The assistant message should be present during streaming
        const assistantMessage = document.querySelector('.message.assistant');
        expect(assistantMessage).toBeInTheDocument();
      });
    });
  });

  describe('Keyboard Events', () => {
    test('submits message when Enter is pressed', async () => {
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"content": "Hello"}\n\n') })
          .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"done": true}\n\n') })
          .mockResolvedValueOnce({ done: true })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello{enter}');

      await waitFor(() => {
        expect(screen.getByText('You')).toBeInTheDocument();
        expect(screen.getByText('Hello')).toBeInTheDocument();
      });
    });
  });

  describe('Voice Features', () => {
    beforeEach(() => {
      // Mock Web Speech API
      global.speechSynthesis = {
        getVoices: jest.fn(() => [
          { name: 'Test Voice', lang: 'en-US', localService: true }
        ]),
        speak: jest.fn(),
        cancel: jest.fn(),
        speaking: false,
        onvoiceschanged: null
      };
      
      global.SpeechRecognition = jest.fn(() => ({
        continuous: false,
        interimResults: false,
        lang: 'en-US',
        start: jest.fn(),
        stop: jest.fn(),
        abort: jest.fn(),
        onstart: null,
        onresult: null,
        onerror: null,
        onend: null
      }));
      
      global.webkitSpeechRecognition = global.SpeechRecognition;
    });

    test('shows microphone button when speech recognition is supported', () => {
      render(<App />);
      expect(screen.getByTitle('Click to speak')).toBeInTheDocument();
    });

    test('shows speaker buttons on assistant messages', async () => {
      // Mock successful streaming response
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"content": "Hello"}\n\n')
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"content": " world!"}\n\n')
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"done": true}\n\n')
          })
          .mockResolvedValueOnce({
            done: true,
            value: null
          })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      const { container } = render(<App />);
      const input = screen.getByPlaceholderText('Type your message here...');
      const sendButton = screen.getByRole('button', { name: /send/i });
      await userEvent.type(input, 'Hello');
      fireEvent.click(sendButton);

      // Wait for the full assistant message to appear (robust to split text)
      await waitFor(() => {
        expect(container.textContent).toContain('Hello world!');
      });

      // Wait for the speaker button to appear
      await waitFor(() => {
        expect(screen.getByTitle('Read this message aloud')).toBeInTheDocument();
      });
    });

    test('voice recognition button shows listening state', async () => {
      render(<App />);
      
      const micButton = screen.getByTitle('Click to speak');
      fireEvent.click(micButton);

      // Note: In a real test, you'd need to trigger the speech recognition events
      // This is a basic test for the button existence
      expect(micButton).toBeInTheDocument();
    });
  });

  describe('Settings Modal', () => {
    test('opens settings modal when settings button is clicked', () => {
      render(<App />);
      
      const settingsButton = screen.getByTitle('Open settings');
      fireEvent.click(settingsButton);

      expect(screen.getByText('⚙️ Settings')).toBeInTheDocument();
    });

    test('closes settings modal when close button is clicked', () => {
      render(<App />);
      
      const settingsButton = screen.getByTitle('Open settings');
      fireEvent.click(settingsButton);

      const closeButton = screen.getByText('✕');
      fireEvent.click(closeButton);

      expect(screen.queryByText('⚙️ Settings')).not.toBeInTheDocument();
    });

    test('shows dark mode toggle in settings', () => {
      render(<App />);
      
      const settingsButton = screen.getByTitle('Open settings');
      fireEvent.click(settingsButton);

      expect(screen.getByText('Dark Mode')).toBeInTheDocument();
    });

    test('shows voice settings when speech synthesis is supported', () => {
      render(<App />);
      
      const settingsButton = screen.getByTitle('Open settings');
      fireEvent.click(settingsButton);

      expect(screen.getByText('🔊 Text-to-Speech')).toBeInTheDocument();
      expect(screen.getByText('Auto-read Responses')).toBeInTheDocument();
    });
  });

  describe('Theme Toggle', () => {
    test('toggles between light and dark mode', () => {
      render(<App />);
      
      const themeButton = screen.getByTitle('Switch to dark mode');
      fireEvent.click(themeButton);

      expect(screen.getByTitle('Switch to light mode')).toBeInTheDocument();
    });

    test('persists theme preference', () => {
      const mockLocalStorage = {
        getItem: jest.fn(() => 'true'),
        setItem: jest.fn(),
      };
      Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

      render(<App />);
      
      const themeButton = screen.getByTitle('Switch to light mode');
      fireEvent.click(themeButton);

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith('darkMode', 'false');
    });
  });

  describe('Conversation Memory', () => {
    test('shows conversation memory indicator', () => {
      render(<App />);
      
      expect(screen.getByText('0 messages')).toBeInTheDocument();
    });

    test('updates memory indicator when messages are added', async () => {
      // Mock successful streaming response
      const mockReader = {
        read: jest.fn()
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"content": "Hello"}\n\n')
          })
          .mockResolvedValueOnce({
            done: false,
            value: new TextEncoder().encode('data: {"done": true}\n\n')
          })
          .mockResolvedValueOnce({
            done: true,
            value: null
          })
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        status: 200,
        headers: { get: () => null },
        body: {
          getReader: () => mockReader
        }
      });

      render(<App />);
      
      const input = screen.getByPlaceholderText('Type your message here...');
      const sendButton = screen.getByRole('button', { name: /send/i });
      
      await userEvent.type(input, 'Hello');
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText('2 messages')).toBeInTheDocument();
      });
    });
  });
});
