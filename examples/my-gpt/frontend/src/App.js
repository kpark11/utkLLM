import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { v4 as uuidv4 } from 'uuid';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [conversationId] = useState(uuidv4());
  const [backendStatus, setBackendStatus] = useState('unknown');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check if dark mode preference is stored in localStorage
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    checkBackendHealth();
  }, []);

  // Save dark mode preference to localStorage
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    // Apply theme to document body
    document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const checkBackendHealth = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/health`);
      setBackendStatus(response.data.service_healthy ? 'healthy' : 'unhealthy');
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: uuidv4(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    const currentMessages = [...messages, userMessage];
    setMessages(currentMessages);
    setInputMessage('');
    setIsLoading(true);
    setIsStreaming(false);

    // Create a placeholder assistant message for streaming
    const assistantMessageId = uuidv4();
    const assistantMessage = {
      id: assistantMessageId,
      type: 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      metadata: null,
      complete: false
    };

    // Add the assistant message immediately but keep loading state for dots
    setMessages(prev => [...prev, assistantMessage]);

    try {
      // Prepare conversation history for the API
      // Keep only the last 20 messages to maintain context while preventing token overflow
      const conversationHistory = currentMessages
        .filter(msg => msg.type !== 'error') // Exclude error messages
        .slice(-20) // Keep only the last 20 messages
        .map(msg => ({
          role: msg.type === 'user' ? 'user' : 'assistant',
          content: msg.content
        }));

      const response = await fetch(`${BACKEND_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          conversation_id: conversationId,
          history: conversationHistory // Include conversation history
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      // Show typing dots for 500ms, then start streaming
      setTimeout(() => {
        setIsLoading(false);
        setIsStreaming(true);
      }, 500);

      let buffer = '';
      let currentContent = '';
      let finalMetadata = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              if (data.error) {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, content: `Error: ${data.error}`, type: 'error', complete: true }
                    : msg
                ));
                break;
              }

              if (data.content) {
                currentContent += data.content;
                finalMetadata = data.metadata;
                
                // Debug: Log what we're receiving
                console.log('Received chunk:', JSON.stringify(data.content), 'Length:', data.content.length);
                
                // Use a closure to capture the current values
                (function(content, metadata) {
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMessageId 
                      ? { ...msg, content: content, metadata: metadata, complete: false }
                      : msg
                  ));
                })(currentContent, finalMetadata);
              }

              if (data.done) {
                // Mark message as complete to hide the cursor
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMessageId 
                    ? { ...msg, complete: true }
                    : msg
                ));
                setIsStreaming(false);
                break;
              }
            } catch (parseError) {
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMessageId 
          ? { ...msg, content: `Error: ${error.message || 'Failed to send message'}`, type: 'error', complete: true }
          : msg
      ));
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return '#10b981';
      case 'unhealthy': return '#f59e0b';
      case 'offline': return '#ef4444';
      default: return '#6b7280';
    }
  };

  return (
    <div className={`app ${isDarkMode ? 'dark' : 'light'}`}>
      {/* Futuristic background effects */}
      <div className="floating-particles"></div>
      <div className="glowing-orb"></div>
      <div className="glowing-orb"></div>
      
      <header className="header">
        <div className="header-content">
          <h1>My GPT</h1>
          <div className="header-actions">
            <div className="status-indicator">
              <span 
                className="status-dot" 
                style={{ backgroundColor: getStatusColor(backendStatus) }}
              ></span>
              <span className="status-text">{backendStatus}</span>
            </div>
            <div className="context-indicator" title="Number of messages in conversation history. The AI remembers the last 20 messages.">
              <span className="context-icon">🧠</span>
              <span className="context-text">
                {messages.filter(m => m.type !== 'error').length} messages
              </span>
            </div>
            <button 
              className="theme-toggle-button" 
              onClick={toggleDarkMode}
              title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
            <button className="clear-button" onClick={clearChat}>
              Clear Chat
            </button>
            <button className="refresh-button" onClick={checkBackendHealth}>
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <div className="messages-container">
          {messages.length === 0 ? (
            <div className="welcome-message">
              <h2>Welcome to My GPT!</h2>
              <p>Start a conversation by typing your message below.</p>
              <p className="memory-notice">🧠 I'll remember our conversation history to provide better, contextual responses!</p>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className={`message ${message.type} ${message.type === 'assistant' && !message.complete ? 'streaming' : ''}`}>
                <div className="message-content">
                  <div className="message-header">
                    <span className="message-sender">
                      {message.type === 'user' ? 'You' : 
                       message.type === 'assistant' ? 'Assistant' : 'Error'}
                    </span>
                    <span className="message-timestamp">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="message-body">
                    {message.type === 'user' || message.type === 'error' ? (
                      <p>{message.content}</p>
                    ) : message.type === 'assistant' && message.content === '' && isLoading ? (
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    ) : (
                      <ReactMarkdown>{message.content || ' '}</ReactMarkdown>
                    )}
                  </div>
                  {message.metadata && (
                    <div className="message-metadata">
                      <small>
                        Model: {message.metadata.model} | 
                        Tokens: {message.metadata.total_tokens}
                      </small>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="footer">
        <form onSubmit={sendMessage} className="input-form">
          <div className="input-container">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message here..."
              disabled={isLoading}
              className="message-input"
            />
            <button 
              type="submit" 
              disabled={isLoading || !inputMessage.trim()}
              className="send-button"
            >
              {isLoading ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </footer>
    </div>
  );
}

export default App;
