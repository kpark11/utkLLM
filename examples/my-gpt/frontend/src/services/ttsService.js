/**
 * Enhanced Text-to-Speech Service with AI voice support
 */

export class TTSService {
  constructor() {
    this.provider = 'browser'; // Default to browser TTS
    this.currentAudio = null; // Track current playing audio
    this.currentAudioUrl = null; // Track current audio blob URL for cleanup
    this.currentUtterance = null; // Track current browser TTS utterance
    this.isPaused = false; // Track pause state
    this.stopTimeouts = []; // Track active stop timeouts to prevent conflicts
    this.config = {
      browser: {
        rate: 0.85,
        pitch: 1.0,
        volume: 1.0,
        voice: null
      },
      openai: {
        model: 'tts-1-hd', // High-quality model
        voice: 'nova', // Expressive voice options: alloy, echo, fable, onyx, nova, shimmer
        speed: 1.0
      },
      azure: {
        voice: 'en-US-JennyNeural',
        rate: 'medium',
        pitch: 'medium'
      },
      elevenlabs: {
        voice_id: 'EXAVITQu4vr4xnSDxMaL', // Bella - expressive voice
        model_id: 'eleven_turbo_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.5,
          use_speaker_boost: true
        }
      }
    };
    
    this.isAvailable = {
      browser: 'speechSynthesis' in window,
      openai: false,
      azure: false,
      elevenlabs: false
    };
    
    this.initializeBrowserTTS();
  }

  async checkProviderAvailability() {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
    
    try {
      const response = await fetch(`${backendUrl}/tts/providers`);
      if (response.ok) {
        const providers = await response.json();
        this.isAvailable = { ...this.isAvailable, ...providers };
      }
    } catch (error) {
      console.warn('Could not check TTS provider availability:', error);
    }
  }

  initializeBrowserTTS() {
    if (!this.isAvailable.browser) return;

    // Wait for voices to be loaded
    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        this.config.browser.voice = this.selectBestBrowserVoice(voices);
      }
    };

    if (window.speechSynthesis.getVoices().length > 0) {
      loadVoices();
    } else {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }

  selectBestBrowserVoice(voices) {
    // Enhanced voice selection with more AI-like voices
    const preferredVoices = [
      // Highest quality voices (neural/AI-enhanced)
      'Google UK English Female', 'Google US English',
      'Microsoft Aria Online (Natural)', 'Microsoft Jenny Online (Natural)',
      'Microsoft Guy Online (Natural)', 'Microsoft Davis Online (Natural)',
      
      // macOS high-quality voices
      'Samantha', 'Alex', 'Victoria', 'Allison', 'Ava', 'Susan', 'Karen', 'Moira',
      
      // Windows high-quality voices  
      'Microsoft Zira Desktop', 'Microsoft David Desktop', 'Microsoft Hazel Desktop',
      'Microsoft Eva Desktop', 'Microsoft Aria Desktop',
      
      // Chrome/Edge enhanced voices
      'Google UK English Male',
      
      // Fallback natural voices
      'Microsoft Zira', 'Microsoft David', 'Microsoft Mark', 'Microsoft Hazel'
    ];

    // First try neural/online voices (highest quality)
    for (const voiceName of preferredVoices) {
      const voice = voices.find(v => 
        v.name.includes(voiceName) && 
        v.lang.startsWith('en') &&
        (v.name.toLowerCase().includes('neural') || 
         v.name.toLowerCase().includes('online') ||
         v.name.toLowerCase().includes('natural') ||
         v.localService)
      );
      if (voice) return voice;
    }

    // Fallback to any good English voice
    return voices.find(v => 
      v.lang.startsWith('en') && v.localService
    ) || voices.find(v => 
      v.lang.startsWith('en')
    ) || voices[0];
  }

  async speak(text, options = {}) {
    const provider = options.provider || this.provider;
    
    if (!this.isAvailable[provider]) {
      console.warn(`TTS provider ${provider} not available, falling back to browser`);
      return this.speakWithBrowser(text, options);
    }

    switch (provider) {
      case 'openai':
        return this.speakWithOpenAI(text, options);
      case 'azure':
        return this.speakWithAzure(text, options);
      case 'elevenlabs':
        return this.speakWithElevenLabs(text, options);
      case 'browser':
      default:
        return this.speakWithBrowser(text, options);
    }
  }

  async speakWithBrowser(text, options = {}) {
    return new Promise((resolve, reject) => {
      if (!this.isAvailable.browser) {
        reject(new Error('Browser TTS not available'));
        return;
      }

      // Stop any current speech
      this.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      const config = { ...this.config.browser, ...options };
      
      utterance.rate = config.rate;
      utterance.pitch = config.pitch;
      utterance.volume = config.volume;
      
      if (config.voice || this.config.browser.voice) {
        utterance.voice = config.voice || this.config.browser.voice;
      }

      // Track current utterance for pause/resume
      this.currentUtterance = utterance;
      this.isPaused = false;

      utterance.onend = () => {
        this.currentUtterance = null;
        this.isPaused = false;
        resolve();
      };
      utterance.onerror = (error) => {
        this.currentUtterance = null;
        this.isPaused = false;
        reject(error);
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  async speakWithOpenAI(text, options = {}) {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      const config = { ...this.config.openai, ...options };
      
      const response = await fetch(`${backendUrl}/tts/openai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice: config.voice,
          model: config.model,
          speed: config.speed
        })
      });

      if (!response.ok) {
        throw new Error(`OpenAI TTS failed: ${response.statusText}`);
      }

      const audioBlob = await response.blob();
      return this.playAudioBlob(audioBlob);
    } catch (error) {
      console.error('OpenAI TTS error:', error);
      // Fallback to browser TTS
      return this.speakWithBrowser(text, options);
    }
  }

  async speakWithElevenLabs(text, options = {}) {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      const config = { ...this.config.elevenlabs, ...options };
      
      const response = await fetch(`${backendUrl}/tts/elevenlabs/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice_id: config.voice_id,
          model_id: config.model_id,
          voice_settings: config.voice_settings
        })
      });

      if (!response.ok) {
        throw new Error(`ElevenLabs TTS failed: ${response.statusText}`);
      }

      const audioBlob = await response.blob();
      return this.playAudioBlob(audioBlob);
    } catch (error) {
      console.error('ElevenLabs TTS error:', error);
      // Fallback to browser TTS
      return this.speakWithBrowser(text, options);
    }
  }

  async speakWithAzure(text, options = {}) {
    try {
      const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';
      const config = { ...this.config.azure, ...options };
      
      const response = await fetch(`${backendUrl}/tts/azure/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          voice: config.voice,
          rate: config.rate,
          pitch: config.pitch
        })
      });

      if (!response.ok) {
        throw new Error(`Azure TTS failed: ${response.statusText}`);
      }

      const audioBlob = await response.blob();
      return this.playAudioBlob(audioBlob);
    } catch (error) {
      console.error('Azure TTS error:', error);
      // Fallback to browser TTS
      return this.speakWithBrowser(text, options);
    }
  }

  async playAudioBlob(audioBlob) {
    return new Promise((resolve, reject) => {
      // Stop any currently playing audio
      this.stop();
      
      const audio = new Audio();
      const audioUrl = URL.createObjectURL(audioBlob);
      
      // Track the current audio element and URL for cleanup
      this.currentAudio = audio;
      this.currentAudioUrl = audioUrl;
      this.isPaused = false;
      
      audio.src = audioUrl;
      
      const cleanup = () => {
        if (this.currentAudioUrl) {
          URL.revokeObjectURL(this.currentAudioUrl);
          this.currentAudioUrl = null;
        }
        this.currentAudio = null;
        this.isPaused = false;
      };
      
      audio.onended = () => {
        cleanup();
        resolve();
      };
      
      audio.onerror = (error) => {
        cleanup();
        reject(error);
      };
      
      audio.play().catch((error) => {
        cleanup();
        reject(error);
      });
    });
  }

  stop() {
    console.log('TTS stop() called - SUPER AGGRESSIVE MODE');
    console.log('speechSynthesis.speaking before stop:', window.speechSynthesis?.speaking);
    
    // Clear any pending stop timeouts to prevent conflicts
    this.stopTimeouts.forEach(timeout => clearTimeout(timeout));
    this.stopTimeouts = [];
    
    // IMMEDIATE browser TTS stopping - try everything at once
    if (window.speechSynthesis) {
      // Method 1: Multiple immediate cancels
      for (let i = 0; i < 5; i++) {
        window.speechSynthesis.cancel();
      }
      
      // Method 2: Pause then cancel
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
      
      // Method 3: Set volume to 0 first
      try {
        const utterances = window.speechSynthesis.getVoices();
        if (utterances) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {
        console.warn('Error with getVoices:', e);
      }
      
      // Method 4: Create and cancel dummy utterance to clear queue
      try {
        const dummy = new SpeechSynthesisUtterance('');
        dummy.volume = 0;
        window.speechSynthesis.speak(dummy);
        window.speechSynthesis.cancel();
      } catch (e) {
        console.warn('Error with dummy utterance:', e);
      }
      
      console.log('speechSynthesis.speaking after immediate stop:', window.speechSynthesis?.speaking);
    }
    
    // Stop current AI-generated audio and clean up
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.src = '';
        this.currentAudio.load();
      } catch (error) {
        console.warn('Error stopping current audio:', error);
      }
      this.currentAudio = null;
    }
    
    // Clean up audio blob URL
    if (this.currentAudioUrl) {
      URL.revokeObjectURL(this.currentAudioUrl);
      this.currentAudioUrl = null;
    }
    
    // Reset all internal state
    this.currentUtterance = null;
    this.isPaused = false;
    
    // Stop any other playing audio elements (fallback)
    const audioElements = document.querySelectorAll('audio');
    audioElements.forEach(audio => {
      try {
        if (!audio.paused) {
          audio.pause();
          audio.currentTime = 0;
          audio.src = '';
          audio.load();
        }
      } catch (error) {
        console.warn('Error stopping audio element:', error);
      }
    });
    
    console.log('TTS stop() completed');
  }

  // Nuclear option: force stop everything
  forceStopAll() {
    console.log('TTS forceStopAll() called - NUCLEAR OPTION');
    
    // Clear any pending timeouts
    this.stopTimeouts.forEach(timeout => clearTimeout(timeout));
    this.stopTimeouts = [];
    
    // NUCLEAR browser TTS stopping
    if (window.speechSynthesis) {
      console.log('Nuclear: Force stopping browser TTS');
      
      // Immediate cancels
      for (let i = 0; i < 5; i++) {
        window.speechSynthesis.cancel();
      }
      
      // Pause + cancel combo
      window.speechSynthesis.pause();
      window.speechSynthesis.cancel();
      
      // Try to break the speech queue with dummy utterances
      try {
        const dummy1 = new SpeechSynthesisUtterance('');
        const dummy2 = new SpeechSynthesisUtterance(' ');
        window.speechSynthesis.speak(dummy1);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(dummy2);
        window.speechSynthesis.cancel();
      } catch (e) {
        console.warn('Error with dummy utterances:', e);
      }
      
      // Last resort: repeated cancels over time
      let nukeCancels = 0;
      const nukeInterval = setInterval(() => {
        if (nukeCancels < 20) {
          window.speechSynthesis.cancel();
          nukeCancels++;
        } else {
          clearInterval(nukeInterval);
        }
      }, 25);
      
      // Make sure we clean up the interval after max time
      setTimeout(() => {
        clearInterval(nukeInterval);
      }, 1000);
    }
    
    // Stop ALL audio elements in the document
    const allAudio = document.getElementsByTagName('audio');
    for (let audio of allAudio) {
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.src = '';
        audio.load();
        // Only remove dynamically created audio elements
        if (!audio.id && !audio.dataset.persistent) {
          audio.remove();
        }
      } catch (e) {
        console.warn('Error force stopping audio:', e);
      }
    }
    
    // Clean up blob URLs
    if (this.currentAudioUrl) {
      URL.revokeObjectURL(this.currentAudioUrl);
      this.currentAudioUrl = null;
    }
    
    // Reset all state
    this.currentAudio = null;
    this.currentUtterance = null;
    this.isPaused = false;
    
    console.log('TTS forceStopAll() completed');
  }

  pause() {
    if (this.provider === 'browser') {
      // For browser TTS, we need to pause the entire synthesis
      if (window.speechSynthesis && window.speechSynthesis.speaking && !this.isPaused) {
        window.speechSynthesis.pause();
        this.isPaused = true;
        return true;
      }
    } else {
      // For AI-generated audio
      if (this.currentAudio && !this.currentAudio.paused) {
        this.currentAudio.pause();
        this.isPaused = true;
        return true;
      }
    }
    return false;
  }

  resume() {
    if (this.provider === 'browser') {
      // For browser TTS
      if (window.speechSynthesis && this.isPaused) {
        window.speechSynthesis.resume();
        this.isPaused = false;
        return true;
      }
    } else {
      // For AI-generated audio
      if (this.currentAudio && this.isPaused) {
        this.currentAudio.play().then(() => {
          this.isPaused = false;
        }).catch(console.error);
        return true;
      }
    }
    return false;
  }

  togglePause() {
    if (this.isPaused) {
      return this.resume();
    } else {
      return this.pause();
    }
  }

  isPlaying() {
    try {
      if (this.provider === 'browser') {
        // More reliable check for browser TTS
        const speaking = window.speechSynthesis && window.speechSynthesis.speaking;
        const notPaused = !this.isPaused;
        return speaking && notPaused;
      } else {
        return this.currentAudio && 
               !this.currentAudio.paused && 
               !this.currentAudio.ended && 
               !this.isPaused;
      }
    } catch (error) {
      console.warn('Error checking isPlaying state:', error);
      return false;
    }
  }

  isActive() {
    try {
      // Returns true if TTS is either playing or paused (but not stopped)
      if (this.provider === 'browser') {
        const speaking = window.speechSynthesis && window.speechSynthesis.speaking;
        const hasPendingUtterance = this.currentUtterance && this.isPaused;
        return speaking || hasPendingUtterance;
      } else {
        const hasActiveAudio = this.currentAudio && !this.currentAudio.ended;
        return hasActiveAudio || this.isPaused;
      }
    } catch (error) {
      console.warn('Error checking isActive state:', error);
      return false;
    }
  }

  isPausedState() {
    return this.isPaused;
  }

  setProvider(provider) {
    if (this.isAvailable[provider]) {
      this.provider = provider;
      return true;
    }
    return false;
  }

  getAvailableProviders() {
    return Object.entries(this.isAvailable)
      .filter(([, available]) => available)
      .map(([provider]) => provider);
  }

  updateConfig(provider, config) {
    if (this.config[provider]) {
      this.config[provider] = { ...this.config[provider], ...config };
    }
  }
}

export default new TTSService();
