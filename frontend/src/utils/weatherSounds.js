// Weather sound effects utility
class WeatherSounds {
  constructor() {
    this.audioContext = null;
    this.rainSound = null;
    this.isPlaying = false;
    this.volume = 0.3;
  }

  // Initialize audio context
  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // Generate rain sound using Web Audio API
  createRainSound() {
    if (!this.audioContext) this.init();

    const bufferSize = this.audioContext.sampleRate * 2;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate white noise for rain effect
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Apply low-pass filter for more realistic rain sound
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1000;
    filter.Q.value = 1;

    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = this.volume;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    return { source, gainNode };
  }

  // Play rain sound
  playRain() {
    if (this.isPlaying) return;

    try {
      this.rainSound = this.createRainSound();
      this.rainSound.source.start(0);
      this.isPlaying = true;
      console.log('🌧️ Rain sound started');
    } catch (error) {
      console.error('Error playing rain sound:', error);
    }
  }

  // Stop rain sound
  stopRain() {
    if (!this.isPlaying || !this.rainSound) return;

    try {
      // Fade out
      const fadeTime = 1.0;
      this.rainSound.gainNode.gain.exponentialRampToValueAtTime(
        0.01,
        this.audioContext.currentTime + fadeTime
      );

      setTimeout(() => {
        if (this.rainSound && this.rainSound.source) {
          this.rainSound.source.stop();
          this.rainSound = null;
          this.isPlaying = false;
          console.log('🌧️ Rain sound stopped');
        }
      }, fadeTime * 1000);
    } catch (error) {
      console.error('Error stopping rain sound:', error);
    }
  }

  // Toggle rain sound
  toggleRain() {
    if (this.isPlaying) {
      this.stopRain();
    } else {
      this.playRain();
    }
    return this.isPlaying;
  }

  // Set volume (0 to 1)
  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.rainSound && this.rainSound.gainNode) {
      this.rainSound.gainNode.gain.value = this.volume;
    }
  }

  // Play thunder sound effect
  playThunder() {
    if (!this.audioContext) this.init();

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();
      const filter = this.audioContext.createBiquadFilter();

      oscillator.type = 'sawtooth';
      oscillator.frequency.value = 50;

      filter.type = 'lowpass';
      filter.frequency.value = 200;

      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.5, this.audioContext.currentTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1.5);

      oscillator.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 1.5);

      console.log('⚡ Thunder sound played');
    } catch (error) {
      console.error('Error playing thunder sound:', error);
    }
  }
}

// Export singleton instance
const weatherSounds = new WeatherSounds();
export default weatherSounds;
