// Clean, copyright-safe 114 BPM procedural ambient synthwave/chill studio groove
// Zero third-party MP3 dependencies, sample-accurate lookahead scheduling, smooth fade & video ducking.

class AmbientSoundtrackV34 {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.duckGain = null;
    this.filter = null;
    this.noiseBuffer = null;

    this.playing = false;
    this.muted = false;
    this.ducked = false;
    this.stepIdx = 0;
    this.nextStepTime = 0;
    this.schedulerTimer = null;

    this.bpm = 114;
    this.stepSec = 60 / this.bpm / 4; // 16th-note duration (~0.1315s)
    this.baseVolume = 0.3;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!this.ctx || !this.masterGain || !this.playing) return;
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(
          document.hidden || this.muted ? 0.0001 : this.baseVolume,
          now,
          0.18
        );
      });
    }
  }

  ensureGraph() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 3;
      compressor.attack.value = 0.015;
      compressor.release.value = 0.22;

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 1950;
      this.filter.Q.value = 0.65;

      // Subtle dotted-eighth warm studio echo
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = this.stepSec * 3;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.26;
      const delayTone = this.ctx.createBiquadFilter();
      delayTone.type = 'lowpass';
      delayTone.frequency.value = 1250;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.22;

      delay.connect(delayTone);
      delayTone.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayTone.connect(delayWet);

      this.duckGain = this.ctx.createGain();
      this.duckGain.gain.value = 1.0;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      this.filter.connect(compressor);
      this.filter.connect(delay);
      delayWet.connect(compressor);
      compressor.connect(this.duckGain);
      this.duckGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Soft noise buffer for gentle air brush
      const len = Math.floor(this.ctx.sampleRate * 0.12);
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      let b0 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.96 * b0 + white * 0.04;
        data[i] = b0 * 2.5;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  start({ muted = false } = {}) {
    const ctx = this.ensureGraph();
    if (!ctx) return;
    this.muted = Boolean(muted);

    if (!this.playing) {
      this.playing = true;
      this.stepIdx = 0;
      this.nextStepTime = ctx.currentTime + 0.08;
      this.schedulerTimer = window.setInterval(() => this.scheduleAhead(), 35);
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.linearRampToValueAtTime(
      this.muted ? 0.0001 : this.baseVolume,
      now + 1.15
    );
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (!this.ctx || !this.masterGain) return;
    if (!this.muted && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.muted && !this.playing) {
      this.start({ muted: false });
      return;
    }
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(
      this.muted ? 0.0001 : this.baseVolume,
      now,
      0.16
    );
  }

  setDuck(levelOrBool) {
    let targetGain = 1.0;
    if (typeof levelOrBool === 'number') {
      targetGain = Math.max(0.05, Math.min(1.0, levelOrBool));
      this.ducked = targetGain < 0.99;
    } else {
      this.ducked = Boolean(levelOrBool);
      targetGain = this.ducked ? 0.16 : 1.0;
    }
    if (!this.ctx || !this.duckGain) return;
    const now = this.ctx.currentTime;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setTargetAtTime(targetGain, now, 0.2);
  }

  stop() {
    this.playing = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.15);
    }
  }

  scheduleAhead() {
    if (!this.playing || !this.ctx || document.hidden || this.muted) {
      if (this.ctx && this.nextStepTime < this.ctx.currentTime) {
        this.nextStepTime = this.ctx.currentTime + 0.05;
      }
      return;
    }

    const horizon = this.ctx.currentTime + 0.14;
    while (this.nextStepTime < horizon) {
      this.triggerStep(this.stepIdx, this.nextStepTime);
      this.nextStepTime += this.stepSec;
      this.stepIdx = (this.stepIdx + 1) % 192; // 12 bars of 16 steps for natural build & flow
    }
  }

  triggerStep(step, t) {
    const bar = Math.floor(step / 16); // 0..11
    const sub = step % 16;

    // 4-bar Neo-Synth Harmonic Loop: Cm9 -> Abmaj9 -> Fm9 -> Bb6/9
    const progression = [
      { bass: 65.41, arp: [261.63, 311.13, 392.0, 587.33], pad: [261.63, 311.13, 392.0, 466.16] },
      { bass: 51.91, arp: [207.65, 261.63, 311.13, 466.16], pad: [207.65, 261.63, 311.13, 392.0] },
      { bass: 43.65, arp: [174.61, 207.65, 261.63, 392.0], pad: [174.61, 207.65, 261.63, 349.23] },
      { bass: 58.27, arp: [233.08, 293.66, 349.23, 523.25], pad: [233.08, 293.66, 349.23, 466.16] }
    ];
    const chord = progression[bar % 4];

    // 1. Warm Analog Pluck Arp (continuous pulse like uploaded intro, zero clicks)
    const arpPattern = [0, -1, 2, 1, 3, -1, 2, 1, 0, -1, 2, 3, 2, -1, 1, 2];
    const noteSlot = arpPattern[sub];
    if (noteSlot >= 0) {
      this.playWarmPluck(chord.arp[noteSlot], t, sub % 4 === 0 ? 0.14 : 0.095);
    }

    // 2. Warm Rolling Sub-Bass (beats + syncopated push)
    if (sub === 0 || sub === 6 || sub === 10 || sub === 14) {
      const bassFreq = sub === 14 ? chord.bass * 1.5 : chord.bass;
      const bassGain = sub === 0 ? 0.24 : 0.15;
      this.playWarmBass(bassFreq, t, bassGain, sub === 0 ? 0.34 : 0.18);
    }

    // 3. Soft Lush Synth Pad on Bar Start (and extra chorus lift bars 8..11)
    if (sub === 0) {
      const padVol = bar >= 8 ? 0.068 : 0.042;
      chord.pad.forEach((f, idx) => {
        this.playSoftPad(f * (bar >= 8 && idx === 3 ? 2 : 1), t, this.stepSec * 15.2, padVol);
      });
    }

    // 4. Gentle Deep Pulse Kick & Air Brush after Bar 4 (subtle groove, ZERO harsh snap/click!)
    if (bar >= 4) {
      if (sub === 0 || sub === 8 || (bar >= 8 && sub === 14)) {
        this.playSoftKick(t, sub === 14 ? 0.14 : 0.25);
      }
      if (sub === 4 || sub === 12) {
        this.playAirBrush(t, 0.065);
      } else if (bar >= 8 && (sub === 2 || sub === 6 || sub === 10)) {
        this.playAirBrush(t, 0.025);
      }
    }
  }

  playWarmPluck(freq, t, peakGain) {
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const toneFilter = ctx.createBiquadFilter();
    const amp = ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 1.003, t); // gentle stereo warmth detune

    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(1650, t);
    toneFilter.frequency.exponentialRampToValueAtTime(520, t + 0.24);

    // Smooth non-zero attack avoids any click/pop artifact
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(peakGain, t + 0.016);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);

    osc1.connect(toneFilter);
    osc2.connect(toneFilter);
    toneFilter.connect(amp);
    amp.connect(this.filter);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.32);
    osc2.stop(t + 0.32);
  }

  playWarmBass(freq, t, peakGain, dur) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);

    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(peakGain, t + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(amp);
    amp.connect(this.filter);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playSoftPad(freq, t, dur, peakGain) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(peakGain, t + 0.42);
    amp.gain.setValueAtTime(peakGain * 0.85, t + dur - 0.45);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    osc.connect(amp);
    amp.connect(this.filter);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  }

  playSoftKick(t, peakGain) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);

    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(peakGain, t + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

    osc.connect(amp);
    amp.connect(this.filter);
    osc.start(t);
    osc.stop(t + 0.2);
  }

  playAirBrush(t, peakGain) {
    if (!this.noiseBuffer) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 1800;
    band.Q.value = 1.2;

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(peakGain, t + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

    src.connect(band);
    band.connect(amp);
    amp.connect(this.filter);
    src.start(t);
    src.stop(t + 0.11);
  }
}

export const ambientSoundtrackV34 = new AmbientSoundtrackV34();
