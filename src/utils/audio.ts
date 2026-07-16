/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class AudioService {
  private ctx: AudioContext | null = null;
  private musicInterval: number | null = null;
  private isMusicPlaying = false;
  private musicNodes: AudioNode[] = [];
  
  // Settings values
  public soundEnabled = true;
  public musicEnabled = false;
  public voiceEnabled = false;

  constructor() {
    // Audio is initialized on first user interaction
  }

  public init() {
    if (this.ctx) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    } catch (e) {
      console.warn("Web Audio API not supported in this browser:", e);
    }
  }

  private resumeContext() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  /**
   * Synthesizes a soft, organic bubble pop sound
   */
  public playPop() {
    this.resumeContext();
    if (!this.soundEnabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    
    // We combine a quick pitch sweep with a soft bandpass filter to sound realistic yet non-startling.
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    
    // Pitch starts slightly higher, sweeps down then up rapidly
    osc.frequency.setValueAtTime(250, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.04);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.08);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(350, now);
    filter.Q.setValueAtTime(2, now);

    // Short, smooth envelope to prevent clicking
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.25, now + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  /**
   * Synthesizes a shiny golden pop sound (arpeggio / sparkle)
   */
  public playGoldenPop() {
    this.resumeContext();
    if (!this.soundEnabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Bright C Major triad)
    
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.035;
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2000, t);
      filter.frequency.exponentialRampToValueAtTime(500, t + 0.15);

      gainNode.gain.setValueAtTime(0.001, t);
      gainNode.gain.linearRampToValueAtTime(0.12, t + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.22);
    });
  }

  /**
   * Synthesizes a magical, sliding rainbow pop sound
   */
  public playRainbowPop() {
    this.resumeContext();
    if (!this.soundEnabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    // Smooth frequency slide upwards (magical feeling)
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.18);

    filter.type = 'peaking';
    filter.frequency.setValueAtTime(600, now);
    filter.Q.setValueAtTime(1, now);

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.03);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.22);
  }

  /**
   * Synthesizes a warm, heartbeat-like minor 3rd / love pop for hearts
   */
  public playHeartPop() {
    this.resumeContext();
    if (!this.soundEnabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [349.23, 440.00, 523.25, 698.46]; // F4, A4, C5, F5 (Warm F Major)
    
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.03;
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      
      gainNode.gain.setValueAtTime(0.001, t);
      gainNode.gain.linearRampToValueAtTime(0.1, t + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  /**
   * Tiny chime for general milestones or small events
   */
  public playChime() {
    this.resumeContext();
    if (!this.soundEnabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now); // A5

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.1, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gainNode);
    gainNode.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.32);
  }

  /**
   * Level cleared: A beautiful ascending pentatonic chime cascade
   */
  public playLevelUp() {
    this.resumeContext();
    if (!this.soundEnabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    // C Major Pentatonic (cozy, optimistic, relaxing)
    const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]; // C4, D4, E4, G4, A4, C5, D5, E5
    
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.08;
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      // Sine for pure, warm tone
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, t);

      gainNode.gain.setValueAtTime(0.001, t);
      gainNode.gain.linearRampToValueAtTime(0.08, t + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /**
   * Safe, gentle rhythmic applause/taps + sweet celebration chord.
   * Standard cheering sounds can trigger sensory overload in autistic children,
   * so we synthesize a rhythmic woodblock-like gentle applause/patting, then a cozy warm Gmaj7 chord.
   */
  public playGentleApplause() {
    this.resumeContext();
    if (!this.soundEnabled || !this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Play a friendly rhythmic pat-pat-pat (clapping hands)
    for (let i = 0; i < 12; i++) {
      if (!this.ctx) return;
      // Slight random variation in timing
      const delay = i * 0.07 + Math.random() * 0.015;
      const t = now + delay;
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      const bandpass = this.ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(100, t + 0.03);

      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1500, t);
      bandpass.Q.setValueAtTime(3, t);

      gainNode.gain.setValueAtTime(0.001, t);
      gainNode.gain.linearRampToValueAtTime(0.05, t + 0.005);
      gainNode.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

      osc.connect(bandpass);
      bandpass.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.04);
    }

    // Simultaneously, play a beautiful soft chord resolving at the end
    const chord = [293.66, 369.99, 440.00, 587.33, 739.99]; // D4, F#4, A4, D5, F#5 (Soft D Major)
    chord.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + 0.25 + idx * 0.04;
      
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      
      gainNode.gain.setValueAtTime(0.001, t);
      gainNode.gain.linearRampToValueAtTime(0.06, t + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, t + 1.2);

      osc.connect(gainNode);
      gainNode.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 1.3);
    });
  }

  /**
   * Generative ambient peaceful pad synthesizer.
   * Plays warm, soothing chords every 4 seconds in a beautiful progression.
   */
  public startBackgroundMusic() {
    this.resumeContext();
    if (!this.musicEnabled) {
      this.stopBackgroundMusic();
      return;
    }
    if (this.isMusicPlaying || !this.ctx) return;
    
    this.isMusicPlaying = true;
    
    // Soothing ambient chord progressions (Amaj9 -> Dmaj9 -> E6 -> Amaj9, etc.)
    // These notes are incredibly harmonious and stress-relieving.
    const progressions = [
      [220.00, 277.18, 329.63, 415.30, 493.88], // A3, C#4, E4, G#4, B4 (Amaj9)
      [146.83, 220.00, 293.66, 369.99, 440.00], // D3, A3, D4, F#4, A4 (Dmaj7)
      [164.81, 246.94, 329.63, 392.00, 493.88], // E3, B3, E4, G4, B4 (Em7)
      [220.00, 277.18, 329.63, 392.00, 493.88], // A3, C#4, E4, G4, B4 (A7)
    ];

    let progressionIndex = 0;

    const playAmbientChord = () => {
      if (!this.isMusicPlaying || !this.ctx) return;

      const now = this.ctx.currentTime;
      const chord = progressions[progressionIndex];
      progressionIndex = (progressionIndex + 1) % progressions.length;

      // Play each note with a very soft, slow attack and long release (like a cloud pad)
      chord.forEach((freq, idx) => {
        if (!this.ctx) return;
        
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator(); // detuned for lush stereo/chorus feel
        const gainNode = this.ctx.createGain();
        const lowpass = this.ctx.createBiquadFilter();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq + 1.5, now); // slightly detuned

        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(450, now); // filtered to keep it ultra warm and round
        lowpass.Q.setValueAtTime(1, now);

        // Slow attack (1.5 seconds) and slow release (2.5 seconds)
        gainNode.gain.setValueAtTime(0.001, now);
        gainNode.gain.linearRampToValueAtTime(0.035, now + 1.8 + idx * 0.1); // staggered swell
        gainNode.gain.setValueAtTime(0.035, now + 3.2);
        gainNode.gain.exponentialRampToValueAtTime(0.001, now + 5.5);

        osc1.connect(lowpass);
        osc2.connect(lowpass);
        lowpass.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc1.start(now);
        osc2.start(now);

        // Keep references to clean up if music is stopped early
        this.musicNodes.push(osc1, osc2, gainNode, lowpass);

        osc1.stop(now + 5.6);
        osc2.stop(now + 5.6);
        
        // Clean up completed nodes from references
        setTimeout(() => {
          this.musicNodes = this.musicNodes.filter(n => n !== osc1 && n !== osc2 && n !== gainNode && n !== lowpass);
        }, 6000);
      });
    };

    // Play immediately
    playAmbientChord();

    // Loop every 4.5 seconds (overlapping slightly for smooth transitions)
    this.musicInterval = window.setInterval(playAmbientChord, 4500);
  }

  public stopBackgroundMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    // Instantly fade out active playing synths to avoid abrupt cuts
    this.musicNodes.forEach(node => {
      try {
        if ('gain' in node) {
          (node as any).gain.setValueAtTime(0.001, 0);
        } else if ('stop' in node) {
          (node as any).stop();
        }
      } catch (e) {
        // ignore errors on stopping already finished nodes
      }
    });
    this.musicNodes = [];
  }

  /**
   * Browser Voice synthesis for encouraging messages.
   * Fully configurable, speaks in a slow, warm, high-pitch (friendly) voice.
   */
  public speakEncouragement(text: string) {
    if (!this.voiceEnabled) return;
    try {
      // Cancel any ongoing speech to prevent overlapping and build-up
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85; // Slightly slower for clear understanding
      utterance.pitch = 1.25; // Friendly and bright
      
      // Select a warm, friendly English voice if available
      const voices = window.speechSynthesis.getVoices();
      const kidVoice = voices.find(voice => 
        voice.lang.includes('en') && 
        (voice.name.toLowerCase().includes('google') || voice.name.toLowerCase().includes('natural') || voice.name.toLowerCase().includes('samantha'))
      );
      if (kidVoice) {
        utterance.voice = kidVoice;
      }
      
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error:", e);
    }
  }
}

export const audio = new AudioService();
