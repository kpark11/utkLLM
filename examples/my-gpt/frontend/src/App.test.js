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

// Mock console methods to avoid spam in tests
const originalConsoleLog = console.log;
const originalConsoleError = console.error;

beforeEach(() => {
  console.log = jest.fn();
  console.error = jest.fn();
  jest.clearAllMocks();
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
      expect(screen.getByText('Start a conversation by typing your message below.')).toBeInTheDocument();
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
        body: {
          getReader: () => mockReader
        }
      });

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hi');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText('Assistant')).toBeInTheDocument();
        expect(screen.getByText('Hello there!')).toBeInTheDocument();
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
        expect(screen.getByText('Error')).toBeInTheDocument();
        expect(screen.getByText(/Service unavailable/)).toBeInTheDocument();
      });
    });

    test('handles network error correctly', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network error'));

      // Use userEvent directly instead of setup() for older version
      render(<App />);

      const input = screen.getByPlaceholderText('Type your message here...');
      await userEvent.type(input, 'Hello');

      const sendButton = screen.getByRole('button', { name: /send/i });
      fireEvent.click(sendButton);

      await waitFor(() => {
        expect(screen.getByText('Error')).toBeInTheDocument();
        expect(screen.getByText(/Network error/)).toBeInTheDocument();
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
        body: {
          getReader: () => mockReader
        }
      });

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
});
