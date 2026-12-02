import { useGameStore } from '../store/gameStore';

/**
 * Procedural Web Audio synthesizer for Chia's Solo Adventure.
 * Zero external audio assets required; cleanly handles browser autoplay policies.
 */
class SoundManager {
  private ctx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (!useGameStore.getState().soundEnabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    freqEnd?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume = 0.08, highpass = 600, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sampleRate = ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(highpass, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  playJump() {
    this.playTone(280, 0.16, 'sine', 0.14, 0, 560);
  }

  playMomWave() {
    this.playNoise(0.18, 0.09, 1200);
    this.playTone(523, 0.12, 'triangle', 0.12, 0, 784);
    this.playTone(659, 0.14, 'sine', 0.1, 0.04, 1046);
  }

  playHit() {
    this.playTone(210, 0.12, 'square', 0.09, 0, 110);
    this.playTone(440, 0.09, 'triangle', 0.08, 0.02, 220);
  }

  playPoof() {
    this.playTone(523, 0.1, 'sine', 0.11, 0);
    this.playTone(659, 0.1, 'sine', 0.11, 0.06);
    this.playTone(784, 0.14, 'sine', 0.12, 0.12);
    this.playTone(1046, 0.2, 'triangle', 0.11, 0.18);
  }

  playChiaHurt() {
    this.playTone(300, 0.18, 'triangle', 0.13, 0, 170);
  }

  playHeal() {
    this.playTone(440, 0.12, 'sine', 0.12, 0);
    this.playTone(554, 0.12, 'sine', 0.12, 0.08);
    this.playTone(659, 0.18, 'sine', 0.14, 0.16);
  }

  playBikeBell() {
    this.playTone(1560, 0.16, 'sine', 0.08, 0);
    this.playTone(1560, 0.18, 'sine', 0.08, 0.12);
  }

  playKeysCollected() {
    const notes = [523, 659, 784, 1046, 1318];
    notes.forEach((n, i) => this.playTone(n, 0.22, 'triangle', 0.14, i * 0.09));
  }

  playKeyFobChirp() {
    this.playTone(1800, 0.07, 'sine', 0.11, 0, 2200);
    this.playTone(1800, 0.07, 'sine', 0.11, 0.14, 2200);
  }

  playDoorClose() {
    this.playTone(130, 0.1, 'triangle', 0.14, 0, 65);
    this.playNoise(0.06, 0.08, 400);
  }

  playEngineStart() {
    this.playTone(75, 0.45, 'sawtooth', 0.07, 0, 125);
    this.playTone(112, 0.5, 'triangle', 0.06, 0.1, 140);
  }

  playHornHonk() {
    this.playTone(349, 0.16, 'sawtooth', 0.09, 0);
    this.playTone(440, 0.16, 'sawtooth', 0.09, 0);
    this.playTone(349, 0.22, 'sawtooth', 0.09, 0.2);
    this.playTone(440, 0.22, 'sawtooth', 0.09, 0.2);
  }

  playSplash() {
    this.playNoise(0.28, 0.11, 900);
    this.playTone(260, 0.16, 'sine', 0.07, 0, 140);
  }

  playLightSwitch() {
    this.playTone(900, 0.03, 'square', 0.08, 0);
  }

  playSurpriseCheer() {
    // Party horn + festive major chord fanfare
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((n, idx) => {
      this.playTone(n, 0.55, 'triangle', 0.12, idx * 0.05);
    });
    this.playNoise(0.45, 0.08, 1500, 0.1);
  }

  playBlowAir() {
    this.playNoise(0.18, 0.07, 750);
  }

  playHappyBirthdayFanfare() {
    // Joyful "Happy Birthday to You" opening phrase
    const melody: Array<[number, number, number]> = [
      [392.0, 0.18, 0.0],   // G4
      [392.0, 0.14, 0.2],   // G4
      [440.0, 0.34, 0.36],  // A4
      [392.0, 0.34, 0.72],  // G4
      [523.25, 0.34, 1.08], // C5
      [493.88, 0.65, 1.44], // B4
    ];
    melody.forEach(([freq, dur, delay]) => {
      this.playTone(freq, dur, 'triangle', 0.14, delay);
      this.playTone(freq * 2, dur * 0.8, 'sine', 0.05, delay);
    });
    this.playNoise(0.5, 0.06, 1800, 0.15);
  }

  playLightningCrack() {
    this.playNoise(0.28, 0.12, 1600);
    this.playTone(180, 0.25, 'sawtooth', 0.09, 0.02, 70);
  }

  playGateUnlock() {
    this.playTone(523.25, 0.14, 'triangle', 0.13, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.13, 0.09);
    this.playTone(783.99, 0.2, 'triangle', 0.14, 0.18);
    this.playTone(1046.5, 0.28, 'sine', 0.13, 0.27);
  }

  playStarCollect() {
    this.playTone(784, 0.09, 'sine', 0.11, 0);
    this.playTone(1046.5, 0.14, 'triangle', 0.12, 0.06);
  }
}

export const soundManager = new SoundManager();
