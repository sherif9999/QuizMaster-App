class SoundManager {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
  }

  /**
   * Initialize the audio context (must be called after user interaction)
   */
  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  /**
   * Play a synthesized beep sound
   * @param {number} frequency - Frequency in Hz
   * @param {number} duration - Duration in seconds
   * @param {string} type - Oscillator type (sine, square, triangle, sawtooth)
   * @param {number} volume - Volume (0-1)
   */
  playTone(frequency, duration, type = 'sine', volume = 0.3) {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  /**
   * Play correct answer sound (pleasant ascending notes)
   */
  playCorrect() {
    this.playTone(523.25, 0.1, 'sine', 0.3); // C5
    setTimeout(() => this.playTone(659.25, 0.1, 'sine', 0.3), 100); // E5
    setTimeout(() => this.playTone(783.99, 0.15, 'sine', 0.3), 200); // G5
  }

  /**
   * Play wrong answer sound (low buzz)
   */
  playWrong() {
    this.playTone(200, 0.3, 'sawtooth', 0.2);
  }

  /**
   * Play timer tick sound
   */
  playTick() {
    this.playTone(800, 0.05, 'square', 0.1);
  }

  /**
   * Play timer warning sound (urgent beep)
   */
  playWarning() {
    this.playTone(600, 0.1, 'square', 0.2);
  }

  /**
   * Play time's up sound
   */
  playTimeUp() {
    this.playTone(300, 0.2, 'sawtooth', 0.3);
    setTimeout(() => this.playTone(200, 0.3, 'sawtooth', 0.3), 200);
  }

  /**
   * Play quiz complete fanfare
   */
  playComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.3), i * 150);
    });
  }

  /**
   * Toggle sound on/off
   */
  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }
}


export const soundManager = new SoundManager();
