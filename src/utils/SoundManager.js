export class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.initialized = false;
    }

    _initAudio() {
        if (this.initialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    _playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);
        
        gainNode.gain.setValueAtTime(volume, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    _playClick() {
        if (!this.enabled || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = 'square';
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.05);
        
        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.05);
    }

    _playChime() {
        if (!this.enabled || !this.audioContext) return;
        
        const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.3, 'sine', 0.2), i * 80);
        });
    }

    _playCombo() {
        if (!this.enabled || !this.audioContext) return;
        
        const notes = [392, 523.25, 659.25, 783.99]; // G4, C5, E5, G5
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.2, 'triangle', 0.25), i * 60);
        });
    }

    _playGameOver() {
        if (!this.enabled || !this.audioContext) return;
        
        const notes = [392, 349.23, 293.66, 261.63]; // G4, F4, D4, C4 (descending)
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.4, 'sawtooth', 0.15), i * 150);
        });
    }

    _playMilestone() {
        if (!this.enabled || !this.audioContext) return;
        
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.25, 'sine', 0.3), i * 100);
        });
    }

    play(soundName) {
        if (!this.enabled) return;
        
        // Initialize audio context on first user interaction
        if (!this.initialized) {
            this._initAudio();
        }
        
        switch(soundName) {
            case 'place':
                this._playClick();
                break;
            case 'clear':
                this._playChime();
                break;
            case 'combo':
                this._playCombo();
                break;
            case 'gameOver':
                this._playGameOver();
                break;
            case 'milestone':
                this._playMilestone();
                break;
        }
    }

    toggle() {
        this.enabled = !this.enabled;
        
        // Resume audio context if it was suspended
        if (this.enabled && this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        return this.enabled;
    }
}