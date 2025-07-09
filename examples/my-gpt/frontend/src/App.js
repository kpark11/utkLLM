import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { v4 as uuidv4 } from 'uuid';
import ttsService from './services/ttsService';
import './App.css';

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL ||
  (process.env.NODE_ENV === 'production'
    ? 'https://m1.viridian.ise.utk.edu'
    : 'http://localhost:8000');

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
  const [isPaused, setIsPaused] = useState(false);
  const [isStopping, setIsStopping] = useState(false); // New state to prevent race conditions
  const [speakingMessageId, setSpeakingMessageId] = useState(null); // Track which message is being spoken
  const [autoReadResponses, setAutoReadResponses] = useState(() => {
    // Check if auto-read preference is stored in localStorage
    const saved = localStorage.getItem('autoReadResponses');
    return saved ? JSON.parse(saved) : false;
  });
  const [ttsProvider, setTtsProvider] = useState(() => {
    // Check if TTS provider preference is stored in localStorage
    const saved = localStorage.getItem('ttsProvider');
    return saved || 'browser';
  });
  const [availableTtsProviders, setAvailableTtsProviders] = useState(['browser']);
  const [ttsVoices, setTtsVoices] = useState({});
  const [selectedVoices, setSelectedVoices] = useState(() => {
    // Check if voice preferences are stored in localStorage
    const saved = localStorage.getItem('selectedVoices');
    return saved ? JSON.parse(saved) : {
      openai: 'nova',
      azure: 'en-US-JennyNeural',
      elevenlabs: 'EXAVITQu4vr4xnSDxMaL'
    };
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
    
    // Initialize enhanced TTS service
    initializeTTS();
    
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

  // Save TTS provider preference to localStorage
  useEffect(() => {
    localStorage.setItem('ttsProvider', ttsProvider);
  }, [ttsProvider]);

  // Save selected voices to localStorage
  useEffect(() => {
    localStorage.setItem('selectedVoices', JSON.stringify(selectedVoices));
  }, [selectedVoices]);

  // Optimized periodic sync with TTS service state - only when active
  useEffect(() => {
    let interval;
    
    const syncTTSState = () => {
      const isActuallyPlaying = ttsService.isPlaying();
      const isActuallyPaused = ttsService.isPausedState();
      const isActuallyActive = ttsService.isActive();
      
      // Sync speaking state - should be true if active (playing or paused)
      // BUT don't interfere if we're in the middle of stopping
      if (!isActuallyActive && isSpeaking && !isStopping) {
        console.log('Sync: Setting isSpeaking to false');
        setIsSpeaking(false);
        setIsPaused(false);
      } else if (isActuallyActive && !isSpeaking && !isStopping) {
        console.log('Sync: Setting isSpeaking to true');
        setIsSpeaking(true);
      }
      
      // Sync pause state - but not while stopping
      if (isActuallyPaused !== isPaused && !isStopping) {
        console.log('Sync: Setting isPaused to', isActuallyPaused);
        setIsPaused(isActuallyPaused);
      }
    };

    // Only start sync when TTS is potentially active
    if (isSpeaking || ttsService.isActive()) {
      interval = setInterval(syncTTSState, 300); // More frequent when active
    } else {
      // Less frequent check when inactive
      interval = setInterval(syncTTSState, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSpeaking, isPaused, isStopping]); // Add isStopping to dependencies

  // Add global speech monitoring and emergency stop
  useEffect(() => {
    // Global emergency stop function with direct browser API
    const emergencyStop = () => {
      if (window.speechSynthesis?.speaking) {
        console.log('Emergency stop triggered - DIRECT API');
        for (let i = 0; i < 15; i++) {
          window.speechSynthesis.cancel();
        }
        window.speechSynthesis.pause();
        window.speechSynthesis.cancel();
        try {
          const dummy = new SpeechSynthesisUtterance('');
          dummy.volume = 0;
          dummy.rate = 10;
          window.speechSynthesis.speak(dummy);
          window.speechSynthesis.cancel();
        } catch (e) {
          console.warn('Emergency dummy utterance failed:', e);
        }
      }
    };

    // Monitor for speech that shouldn't be happening
    const speechMonitor = setInterval(() => {
      if (window.speechSynthesis?.speaking && !isSpeaking && !isStopping) {
        console.warn('Detected orphaned speech synthesis, stopping with direct API');
        setIsStopping(true);
        emergencyStop();
        setTimeout(() => {
          setIsSpeaking(false);
          setIsPaused(false);
          setIsStopping(false);
          setSpeakingMessageId(null);
        }, 100);
      }
    }, 200); // More frequent monitoring

    // Add keyboard shortcut for emergency stop (Escape key)
    const handleEscapeKey = (event) => {
      if (event.key === 'Escape' && (isSpeaking || window.speechSynthesis?.speaking)) {
        console.log('Escape key emergency stop - DIRECT API');
        setIsStopping(true);
        emergencyStop();
        ttsService.forceStopAll();
        setTimeout(() => {
          setIsSpeaking(false);
          setIsPaused(false);
          setIsStopping(false);
          setSpeakingMessageId(null);
        }, 100);
      }
    };

    document.addEventListener('keydown', handleEscapeKey);

    return () => {
      clearInterval(speechMonitor);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, [isSpeaking, isStopping, speakingMessageId]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const toggleAutoRead = () => {
    // Set stopping state to prevent sync interference
    setIsStopping(true);
    
    // EMERGENCY STOP - Cancel speech IMMEDIATELY before any other operations
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    // Stop any current speech IMMEDIATELY using direct browser API
    if (window.speechSynthesis?.speaking) {
      console.log('toggleAutoRead: Direct stop before toggle');
      window.speechSynthesis.cancel();
      window.speechSynthesis.cancel();
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
    }
    
    // Then toggle the setting FIRST
    setAutoReadResponses(!autoReadResponses);
    
    // Also call our service stop as backup
    ttsService.forceStopAll();
    
    // Verify speech stopped and update UI accordingly
    setTimeout(() => {
      const stillSpeaking = window.speechSynthesis?.speaking;
      if (!stillSpeaking) {
        setIsSpeaking(false);
        setIsPaused(false);
      }
      setIsStopping(false); // Always clear stopping state
    }, 50);
  };

  const speakText = async (text, messageId = null) => {
    if (!speechSynthesisSupported || !text.trim()) return;
    
    // Strip markdown formatting before validation
    const cleanText = stripMarkdown(text);
    if (!cleanText.trim()) return;
    
    try {
      // Stop any current speech before starting new one
      if (ttsService.isActive()) {
        ttsService.stop();
      }
      
      setIsSpeaking(true);
      setIsPaused(false);
      setSpeakingMessageId(messageId); // Set the current message being spoken
      
      // Get the current voice settings for the provider
      const voiceConfig = {};
      if (ttsProvider !== 'browser' && selectedVoices[ttsProvider]) {
        if (ttsProvider === 'openai') {
          voiceConfig.voice = selectedVoices[ttsProvider];
        } else if (ttsProvider === 'azure') {
          voiceConfig.voice = selectedVoices[ttsProvider];
        } else if (ttsProvider === 'elevenlabs') {
          voiceConfig.voice_id = selectedVoices[ttsProvider];
        }
      }
      
      await ttsService.speak(cleanText, { provider: ttsProvider, ...voiceConfig });
    } catch (error) {
      console.error('TTS error:', error);
      // Reset state on error
      setIsSpeaking(false);
      setIsPaused(false);
      setSpeakingMessageId(null);
    } finally {
      // Only reset speaking state if not paused
      if (!ttsService.isPausedState()) {
        setIsSpeaking(false);
        setIsPaused(false);
        setSpeakingMessageId(null);
      }
    }
  };

  const stopSpeaking = () => {
    console.log('stopSpeaking() called - DIRECT BROWSER API MODE');
    setIsStopping(true);

    // EMERGENCY STOP - Cancel speech IMMEDIATELY before any other operations
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    // Aggressive interval-based cancel loop
    let cancelAttempts = 0;
    const maxAttempts = 30;
    const cancelInterval = setInterval(() => {
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
        cancelAttempts++;
        // Try to flush the queue with a dummy utterance every 5 attempts
        if (cancelAttempts % 5 === 0) {
          try {
            const dummy = new SpeechSynthesisUtterance(' ');
            dummy.volume = 0;
            dummy.rate = 10;
            dummy.onstart = () => window.speechSynthesis.cancel();
            window.speechSynthesis.speak(dummy);
          } catch (e) {
            console.warn('Dummy utterance failed:', e);
          }
        }
      } else {
        clearInterval(cancelInterval);
        setIsSpeaking(false);
        setIsPaused(false);
        setIsStopping(false);
        setSpeakingMessageId(null);
        console.log('Speech confirmed stopped (interval) - updating UI');
      }
      if (cancelAttempts >= maxAttempts) {
        clearInterval(cancelInterval);
        setIsSpeaking(false);
        setIsPaused(false);
        setIsStopping(false);
        setSpeakingMessageId(null);
        console.warn('Max cancel attempts reached - forcing UI reset');
      }
    }, 30);

    // Also call our service stop
    ttsService.forceStopAll();
  };

  const pauseResumeSpeaking = () => {
    if (ttsService.isActive()) {
      const success = ttsService.togglePause();
      if (success) {
        const newPausedState = ttsService.isPausedState();
        setIsPaused(newPausedState);
        // Keep isSpeaking true when paused to maintain controls visibility
        if (!newPausedState && !ttsService.isPlaying()) {
          // Only set isSpeaking to false if we're not paused and not playing
          setIsSpeaking(false);
        }
      }
    }
  };

  const changeTtsProvider = (provider) => {
    if (availableTtsProviders.includes(provider)) {
      // Stop current speech before switching providers
      if (ttsService.isActive()) {
        ttsService.stop();
        setIsSpeaking(false);
        setIsPaused(false);
      }
      
      setTtsProvider(provider);
      ttsService.setProvider(provider);
      localStorage.setItem('ttsProvider', provider);
      
      console.log(`TTS provider switched to: ${provider}`);
    } else {
      console.warn(`TTS provider ${provider} is not available`);
    }
  };

  const changeVoice = (provider, voiceId) => {
    const newSelectedVoices = { ...selectedVoices, [provider]: voiceId };
    setSelectedVoices(newSelectedVoices);
    
    // Update the TTS service config
    ttsService.updateConfig(provider, { 
      voice: voiceId,
      voice_id: voiceId 
    });
  };

  const getCurrentVoice = () => {
    if (ttsProvider === 'browser') {
      const voice = getSelectedVoiceInfo();
      return voice ? voice.name : 'Default system voice';
    }
    
    const voiceId = selectedVoices[ttsProvider];
    const providerVoices = ttsVoices[ttsProvider] || [];
    const voice = providerVoices.find(v => v.id === voiceId);
    return voice ? voice.name : 'Default voice';
  };

  const testVoice = () => {
    const testMessage = ttsProvider === 'browser' 
      ? "Hello! This is how I sound with the browser voice. It's the basic text-to-speech available in your browser."
      : `Hello! This is how I sound using ${ttsProvider} AI voice. This should sound much more natural and human-like than the basic browser voice.`;
    speakText(testMessage);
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

  const initializeTTS = async () => {
    try {
      // Check which TTS providers are available
      await ttsService.checkProviderAvailability();
      const providers = ttsService.getAvailableProviders();
      setAvailableTtsProviders(providers);
      
      // Load voice options from backend
      try {
        const response = await fetch(`${BACKEND_URL}/tts/voices`);
        if (response.ok) {
          const voices = await response.json();
          setTtsVoices(voices);
        }
      } catch (error) {
        console.warn('Could not load voice options:', error);
      }
      
      // Set the provider if the saved one is available
      if (providers.includes(ttsProvider)) {
        ttsService.setProvider(ttsProvider);
      } else {
        // Fallback to the best available provider
        const preferredOrder = ['elevenlabs', 'openai', 'azure', 'browser'];
        const bestProvider = preferredOrder.find(p => providers.includes(p)) || 'browser';
        setTtsProvider(bestProvider);
        ttsService.setProvider(bestProvider);
        localStorage.setItem('ttsProvider', bestProvider);
      }
    } catch (error) {
      console.error('TTS initialization failed:', error);
    }
  };

  const reinitializeTTS = async () => {
    console.log('Re-initializing TTS...');
    console.log('Current provider before reinit:', ttsProvider);
    
    // Clear cached provider availability
    await ttsService.checkProviderAvailability();
    const providers = ttsService.getAvailableProviders();
    console.log('Available providers:', providers);
    
    setAvailableTtsProviders(providers);
    
    // If ElevenLabs is available but not selected, switch to it
    if (providers.includes('elevenlabs') && ttsProvider !== 'elevenlabs') {
      console.log('Switching to ElevenLabs');
      setTtsProvider('elevenlabs');
      ttsService.setProvider('elevenlabs');
      localStorage.setItem('ttsProvider', 'elevenlabs');
      console.log('TTS reinitialized. New provider set to: elevenlabs');
    } else {
      console.log('TTS reinitialized. Current provider remains:', ttsProvider);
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
    stopSpeaking();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return '#10b981';
      case 'unhealthy': return '#f59e0b';
      case 'offline': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const stripMarkdown = (text) => {
    if (!text || typeof text !== 'string') return '';
    
    return text
      // Remove headers (# ## ### etc)
      .replace(/^#{1,6}\s+/gm, '')
      // Remove bold and italic (**text** or __text__ or *text* or _text_)
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/\*([^*\n]+)\*/g, '$1')
      .replace(/_([^_\n]+)_/g, '$1')
      // Remove strikethrough (~~text~~)
      .replace(/~~([^~]+)~~/g, '$1')
      // Remove inline code (`text`)
      .replace(/`([^`]+)`/g, '$1')
      // Remove code blocks (```text``` or ``` text ```)
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/`{3,}.*\n?[\s\S]*?\n?`{3,}/g, ' ')
      // Remove links [text](url) -> text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      // Remove reference links [text][ref]
      .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
      // Remove images ![alt](url)
      .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
      // Remove horizontal rules (--- or *** or ___)
      .replace(/^(-{3,}|\*{3,}|_{3,})$/gm, '')
      // Remove blockquotes (> text)
      .replace(/^>\s*/gm, '')
      // Remove table formatting (| text |)
      .replace(/\|/g, ' ')
      // Remove list markers (- * + 1. 2. etc)
      .replace(/^[\s]*[-*+]\s+/gm, '')
      .replace(/^[\s]*\d+\.\s+/gm, '')
      // Remove HTML tags (basic)
      .replace(/<[^>]*>/g, '')
      // Remove escape characters
      .replace(/\\([*_`~\\])/g, '$1')
      // Clean up extra whitespace and newlines
      .replace(/\n{3,}/g, '\n\n')
      .replace(/\s{2,}/g, ' ')
      .trim();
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
            {(isSpeaking || isPaused || isStopping) && (
              <>
                <button 
                  className="pause-resume-button" 
                  onClick={pauseResumeSpeaking}
                  title={isPaused ? "Resume speaking" : "Pause speaking"}
                >
                  {isPaused ? '▶️' : '⏸️'}
                </button>
                <button 
                  className="stop-speaking-button" 
                  onClick={stopSpeaking}
                  title="Stop speaking"
                >
                  🛑
                </button>
              </>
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
                        onClick={() => {
                          if ((isSpeaking || isPaused) && speakingMessageId === message.id) {
                            stopSpeaking();
                          } else if (!isSpeaking && !isPaused) {
                            speakText(message.content, message.id);
                          }
                        }}
                        title={
                          (isSpeaking || isPaused) && speakingMessageId === message.id
                            ? "Stop speaking"
                            : (isSpeaking || isPaused)
                              ? "Another message is being read aloud"
                              : "Read this message aloud"
                        }
                        style={{ pointerEvents: 'all', zIndex: 10 }}
                        disabled={((isSpeaking || isPaused) && speakingMessageId !== message.id)}
                      >
                        {(isSpeaking || isPaused) && speakingMessageId === message.id ? '🛑' : '🎧'}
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
                      <span>Voice Provider</span>
                    </label>
                    <p className="setting-description">
                      Choose your preferred text-to-speech provider
                    </p>
                    <select 
                      className="tts-provider-select"
                      value={ttsProvider}
                      onChange={(e) => changeTtsProvider(e.target.value)}
                    >
                      {availableTtsProviders.map(provider => (
                        <option key={provider} value={provider}>
                          {provider === 'browser' && '🖥️ Browser Voice (Free)'}
                          {provider === 'openai' && '🤖 OpenAI Voice (High Quality)'}
                          {provider === 'elevenlabs' && '🎭 ElevenLabs (Most Natural)'}
                          {provider === 'azure' && '☁️ Azure Cognitive (Neural)'}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Voice Selection for AI Providers */}
                  {ttsProvider !== 'browser' && ttsVoices[ttsProvider] && (
                    <div className="setting-item">
                      <label>
                        <span>Voice Selection</span>
                      </label>
                      <p className="setting-description">
                        Choose a specific voice for {ttsProvider}
                      </p>
                      <select 
                        className="voice-select"
                        value={selectedVoices[ttsProvider] || ''}
                        onChange={(e) => changeVoice(ttsProvider, e.target.value)}
                      >
                        {ttsVoices[ttsProvider].map(voice => (
                          <option key={voice.id} value={voice.id}>
                            {voice.name} - {voice.description}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  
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
                      {getCurrentVoice()}
                    </p>
                    <div className="setting-actions">
                      <button 
                        className="test-voice-button-small" 
                        onClick={testVoice}
                        disabled={isSpeaking}
                      >
                        {isSpeaking ? '🔊 Playing...' : '🎧 Test Voice'}
                      </button>
                      <button 
                        className="test-voice-button-small" 
                        onClick={reinitializeTTS}
                        style={{marginLeft: '0.5rem'}}
                      >
                        🔄 Refresh TTS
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
