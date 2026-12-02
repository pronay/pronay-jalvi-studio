import { soundEngine } from '../../v2/utils/soundEngine';

function triggerHaptic(ms = 8) {
  try {
    if (typeof window !== 'undefined' && typeof window.navigator?.vibrate === 'function') {
      window.navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported or blocked haptics
  }
}

class ArcadeSfxV34 {
  ctx() {
    return soundEngine.getContext();
  }

  // Soft plastic/silicone dome key switch click for D-Pad moves
  playDpad() {
    triggerHaptic(7);
    const ctx = this.ctx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.026);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  // Tactile primary A-button press
  playButtonA() {
    triggerHaptic(11);
    const ctx = this.ctx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.04);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  // Tactile secondary B-button press
  playButtonB() {
    triggerHaptic(10);
    const ctx = this.ctx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // Crisp cartridge insertion snap & two-note boot chime
  playCartridgeSwap() {
    triggerHaptic(14);
    soundEngine.playFlip();
  }

  playBootChime() {
    triggerHaptic(12);
    soundEngine.playCoin();
  }

  playPaddleHit(pitch = 1) {
    soundEngine.playPongHit(pitch);
  }

  playBrickHit() {
    soundEngine.playPongHit(1.3);
  }

  playRotate() {
    const ctx = this.ctx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.04);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playDrop() {
    triggerHaptic(9);
    soundEngine.playStamp();
  }

  playEat() {
    const ctx = this.ctx();
    if (!ctx) return;

    const now = ctx.currentTime;
    [659.25, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const t = now + i * 0.045;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.032, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  playLineClear(lines = 1) {
    if (lines >= 2) {
      soundEngine.playLevelUp();
    } else {
      soundEngine.playCoin();
    }
  }

  playVictory() {
    triggerHaptic(20);
    soundEngine.playLevelUp();
  }

  playGameOver() {
    triggerHaptic(18);
    const ctx = this.ctx();
    if (!ctx) return;

    const now = ctx.currentTime;
    [392, 311.13, 233.08].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;

      const t = now + i * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.045, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }
}

export const arcadeSfxV34 = new ArcadeSfxV34();
