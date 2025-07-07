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
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [speechSynthesisSupported, setSpeechSynthesisSupported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [autoReadResponses, setAutoReadResponses] = useState(() => {
    // Check if auto-read preference is stored in localStorage
    const saved = localStorage.getItem('autoReadResponses');
    return saved ? JSON.parse(saved) : false;
  });
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check if dark mode preference is stored in localStorage
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    checkBackendHealth();
    
    // Check if speech recognition is supported
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setSpeechSupported(true);
    }
    
    // Check if speech synthesis is supported
    if ('speechSynthesis' in window) {
      setSpeechSynthesisSupported(true);
      
      // Load voices (sometimes they load asynchronously)
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          console.log('Speech synthesis voices loaded:', voices.length);
        }
      };
      
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Save dark mode preference to localStorage
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    // Apply theme to document body
    document.body.className = isDarkMode ? 'dark-theme' : 'light-theme';
  }, [isDarkMode]);

  // Save auto-read preference to localStorage
  useEffect(() => {
    localStorage.setItem('autoReadResponses', JSON.stringify(autoReadResponses));
  }, [autoReadResponses]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const toggleAutoRead = () => {
    setAutoReadResponses(!autoReadResponses);
    // Stop any current speech when toggling
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const speakText = (text) => {
    if (!speechSynthesisSupported || !text.trim()) return;
    
    // Stop any current speech
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85; // Slower for more natural speech
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    
    // Find the most natural-sounding voice
    const voices = window.speechSynthesis.getVoices();
    console.log('Available voices:', voices.map(v => ({ name: v.name, lang: v.lang, quality: v.localService ? 'High' : 'Network' })));
    
    // Priority order for natural voices
    const naturalVoiceNames = [
      // macOS high-quality voices
      'Samantha', 'Alex', 'Victoria', 'Allison', 'Ava', 'Susan', 'Karen', 'Moira',
      // Windows high-quality voices  
      'Microsoft Zira Desktop', 'Microsoft David Desktop', 'Microsoft Hazel Desktop',
      'Microsoft Eva Desktop', 'Microsoft Aria Desktop',
      // Chrome/Edge enhanced voices
      'Google UK English Female', 'Google UK English Male', 'Google US English',
      // Fallback natural voices
      'Microsoft Zira', 'Microsoft David', 'Microsoft Mark', 'Microsoft Hazel'
    ];
    
    // First try to find a high-quality local voice by name
    let preferredVoice = null;
    for (const voiceName of naturalVoiceNames) {
      preferredVoice = voices.find(voice => 
        voice.name.includes(voiceName) && 
        voice.lang.startsWith('en') &&
        voice.localService // Prefer local/high-quality voices
      );
      if (preferredVoice) break;
    }
    
    // If no local high-quality voice found, try network voices
    if (!preferredVoice) {
      for (const voiceName of naturalVoiceNames) {
        preferredVoice = voices.find(voice => 
          voice.name.includes(voiceName) && 
          voice.lang.startsWith('en')
        );
        if (preferredVoice) break;
      }
    }
    
    // Fallback to any good English voice
    if (!preferredVoice) {
      preferredVoice = voices.find(voice => 
        voice.lang.startsWith('en') && 
        voice.localService &&
        (voice.name.toLowerCase().includes('female') || voice.name.toLowerCase().includes('premium'))
      ) || voices.find(voice => 
        voice.lang.startsWith('en') && 
        voice.localService
      ) || voices.find(voice => 
        voice.lang.startsWith('en')
      ) || voices[0];
    }
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
      console.log('Selected voice:', preferredVoice.name, 'Local:', preferredVoice.localService);
    }
    
    utterance.onstart = () => {
      setIsSpeaking(true);
    };
    
    utterance.onend = () => {
      setIsSpeaking(false);
    };
    
    utterance.onerror = () => {
      setIsSpeaking(false);
    };
    
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const testVoice = () => {
    speakText("Hello! This is how I sound when reading your AI assistant's responses. I hope you find my voice natural and pleasant to listen to.");
  };

  const openSettings = () => {
    setShowSettings(true);
  };

  const closeSettings = () => {
    setShowSettings(false);
  };

  const getSelectedVoiceInfo = () => {
    if (!speechSynthesisSupported) return null;
    
    const voices = window.speechSynthesis.getVoices();
    const naturalVoiceNames = [
      'Samantha', 'Alex', 'Victoria', 'Allison', 'Ava', 'Susan', 'Karen', 'Moira',
      'Microsoft Zira Desktop', 'Microsoft David Desktop', 'Microsoft Hazel Desktop',
      'Microsoft Eva Desktop', 'Microsoft Aria Desktop',
      'Google UK English Female', 'Google UK English Male', 'Google US English',
      'Microsoft Zira', 'Microsoft David', 'Microsoft Mark', 'Microsoft Hazel'
    ];
    
    // Use same logic as speakText to find the voice
    let preferredVoice = null;
    for (const voiceName of naturalVoiceNames) {
      preferredVoice = voices.find(voice => 
        voice.name.includes(voiceName) && 
        voice.lang.startsWith('en') &&
        voice.localService
      );
      if (preferredVoice) break;
    }
    
    if (!preferredVoice) {
      for (const voiceName of naturalVoiceNames) {
        preferredVoice = voices.find(voice => 
          voice.name.includes(voiceName) && 
          voice.lang.startsWith('en')
        );
        if (preferredVoice) break;
      }
    }
    
    if (!preferredVoice) {
      preferredVoice = voices.find(voice => 
        voice.lang.startsWith('en') && 
        voice.localService &&
        (voice.name.toLowerCase().includes('female') || voice.name.toLowerCase().includes('premium'))
      ) || voices.find(voice => 
        voice.lang.startsWith('en') && 
        voice.localService
      ) || voices.find(voice => 
        voice.lang.startsWith('en')
      ) || voices[0];
    }
    
    return preferredVoice;
  };

  const checkBackendHealth = async () => {
    try {
      const response = await axios.get(`${BACKEND_URL}/health`);
      setBackendStatus(response.data.service_healthy ? 'healthy' : 'unhealthy');
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  const startVoiceRecognition = () => {
    if (!speechSupported) {
      alert('Speech recognition is not supported in your browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputMessage(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        alert('Microphone access denied. Please allow microphone access to use voice input.');
      } else if (event.error === 'no-speech') {
        alert('No speech detected. Please try again.');
      } else {
        alert('Speech recognition error: ' + event.error);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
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

    // Focus the input field after sending
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);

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
                
                // Auto-read the response if enabled
                if (autoReadResponses && currentContent.trim()) {
                  // Small delay to let the message render completely
                  setTimeout(() => {
                    speakText(currentContent);
                  }, 300);
                }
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
      // Ensure input field is focused when response is complete
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  const clearChat = () => {
    setMessages([]);
    // Stop any current speech when clearing chat
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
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
            <button 
              className="settings-button" 
              onClick={openSettings}
              title="Open settings"
            >
              ⚙️
            </button>
            {isSpeaking && (
              <button 
                className="stop-speaking-button" 
                onClick={stopSpeaking}
                title="Stop speaking"
              >
                🛑
              </button>
            )}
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
              <p>Start a conversation by typing your message below{speechSupported ? ' or click the microphone to speak' : ''}.</p>
              <p className="memory-notice">🧠 I'll remember our conversation history to provide better, contextual responses!</p>
              <p className="settings-notice">⚙️ Click the settings button in the header to configure voice options and preferences!</p>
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
                  {message.type === 'assistant' && message.complete && speechSynthesisSupported && (
                    <div className="message-actions">
                      <button 
                        className="speak-button" 
                        onClick={() => speakText(message.content)}
                        disabled={isSpeaking}
                        title="Read this message aloud"
                      >
                        {isSpeaking ? '🔊' : '🎧'}
                      </button>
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
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Type your message here..."
              disabled={isLoading}
              className="message-input"
            />
            {speechSupported && (
              <button 
                type="button"
                onClick={startVoiceRecognition}
                disabled={isLoading || isListening}
                className={`voice-button ${isListening ? 'listening' : ''}`}
                title={isListening ? 'Listening...' : 'Click to speak'}
              >
                {isListening ? '🎙️' : '🎤'}
              </button>
            )}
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

      {/* Settings Modal */}
      {showSettings && (
        <div className="settings-overlay" onClick={closeSettings}>
          <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
            <div className="settings-header">
              <h2>⚙️ Settings</h2>
              <button className="close-button" onClick={closeSettings}>
                ✕
              </button>
            </div>
            
            <div className="settings-content">
              {/* Appearance Settings */}
              <div className="settings-section">
                <h3>🎨 Appearance</h3>
                <div className="setting-item">
                  <label>
                    <span>Dark Mode</span>
                    <button 
                      className={`toggle-switch ${isDarkMode ? 'active' : ''}`}
                      onClick={toggleDarkMode}
                    >
                      <span className="toggle-slider"></span>
                    </button>
                  </label>
                  <p className="setting-description">
                    Switch between light and dark themes
                  </p>
                </div>
              </div>

              {/* Speech Settings */}
              {speechSynthesisSupported && (
                <div className="settings-section">
                  <h3>🔊 Text-to-Speech</h3>
                  <div className="setting-item">
                    <label>
                      <span>Auto-read Responses</span>
                      <button 
                        className={`toggle-switch ${autoReadResponses ? 'active' : ''}`}
                        onClick={toggleAutoRead}
                      >
                        <span className="toggle-slider"></span>
                      </button>
                    </label>
                    <p className="setting-description">
                      Automatically read AI responses aloud when they finish
                    </p>
                  </div>
                  
                  <div className="setting-item">
                    <label>
                      <span>Current Voice</span>
                    </label>
                    <p className="setting-description">
                      {(() => {
                        const voice = getSelectedVoiceInfo();
                        return voice ? 
                          `${voice.name} (${voice.localService ? 'High Quality' : 'Network'})` : 
                          'Default system voice';
                      })()}
                    </p>
                    <div className="setting-actions">
                      <button 
                        className="test-voice-button-small" 
                        onClick={testVoice}
                        disabled={isSpeaking}
                      >
                        {isSpeaking ? '🔊 Playing...' : '🎧 Test Voice'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Voice Input Settings */}
              {speechSupported && (
                <div className="settings-section">
                  <h3>🎤 Voice Input</h3>
                  <div className="setting-item">
                    <label>
                      <span>Speech Recognition</span>
                      <span className="status-badge enabled">Enabled</span>
                    </label>
                    <p className="setting-description">
                      Use the microphone button to speak your questions
                    </p>
                  </div>
                </div>
              )}

              {/* Chat Settings */}
              <div className="settings-section">
                <h3>💬 Chat Behavior</h3>
                <div className="setting-item">
                  <label>
                    <span>Conversation Memory</span>
                    <span className="status-badge enabled">Last 20 messages</span>
                  </label>
                  <p className="setting-description">
                    The AI remembers recent conversation context for better responses
                  </p>
                </div>
                
                <div className="setting-item">
                  <label>
                    <span>Streaming Responses</span>
                    <span className="status-badge enabled">Enabled</span>
                  </label>
                  <p className="setting-description">
                    See responses appear in real-time as the AI generates them
                  </p>
                </div>
              </div>

              {/* System Info */}
              <div className="settings-section">
                <h3>🔧 System Information</h3>
                <div className="setting-item">
                  <label>
                    <span>Backend Status</span>
                    <span className={`status-badge ${backendStatus}`}>
                      {backendStatus}
                    </span>
                  </label>
                  <p className="setting-description">
                    Connection status to the AI backend service
                  </p>
                </div>
                
                <div className="setting-item">
                  <label>
                    <span>Browser Compatibility</span>
                  </label>
                  <div className="compatibility-list">
                    <div className="compatibility-item">
                      <span>Speech Recognition:</span>
                      <span className={`status-badge ${speechSupported ? 'enabled' : 'disabled'}`}>
                        {speechSupported ? 'Supported' : 'Not Supported'}
                      </span>
                    </div>
                    <div className="compatibility-item">
                      <span>Text-to-Speech:</span>
                      <span className={`status-badge ${speechSynthesisSupported ? 'enabled' : 'disabled'}`}>
                        {speechSynthesisSupported ? 'Supported' : 'Not Supported'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="settings-footer">
              <button className="settings-close-button" onClick={closeSettings}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
