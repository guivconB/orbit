// Motor de sons ambiente procedurais via Web Audio API (chuva, ruído marrom, lareira, estação espacial).
// Roda 100% offline, sem arquivos de áudio externos.

export const AMBIENT_TRACKS = ['rain', 'brown', 'fireplace', 'space'] as const;
export type AmbientTrack = (typeof AMBIENT_TRACKS)[number];

export const AMBIENT_META: Record<AmbientTrack, { label: string; description: string }> = {
  rain: { label: 'Chuva na Janela', description: 'Chuva suave contínua' },
  brown: { label: 'Ruído Marrom', description: 'Som grave profundo para foco' },
  fireplace: { label: 'Lareira', description: 'Calor e estalos suaves' },
  space: { label: 'Cabine Orbital', description: 'Drone ambiente espacial' },
};

interface ActiveNodes {
  gain: GainNode;
  stop: () => void;
}

class AmbientEngine {
  private ctx: AudioContext | null = null;
  private active = new Map<AmbientTrack, ActiveNodes>();

  private ensureContext(): AudioContext | null {
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(audio: AudioContext, seconds = 4, brown = false): AudioBuffer {
    const length = audio.sampleRate * seconds;
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      } else {
        data[i] = white * 0.45;
      }
    }
    return buffer;
  }

  private buildTrack(audio: AudioContext, track: AmbientTrack, masterGain: GainNode): () => void {
    const stops: (() => void)[] = [];

    if (track === 'rain') {
      const src = audio.createBufferSource();
      src.buffer = this.createNoiseBuffer(audio, 4, false);
      src.loop = true;

      const bandpass = audio.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 1100;
      bandpass.Q.value = 0.55;

      const lowpass = audio.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 3200;

      src.connect(bandpass).connect(lowpass).connect(masterGain);
      src.start();
      stops.push(() => {
        try { src.stop(); } catch { /* noop */ }
      });
    } else if (track === 'brown') {
      const src = audio.createBufferSource();
      src.buffer = this.createNoiseBuffer(audio, 5, true);
      src.loop = true;

      const lowpass = audio.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 380;

      src.connect(lowpass).connect(masterGain);
      src.start();
      stops.push(() => {
        try { src.stop(); } catch { /* noop */ }
      });
    } else if (track === 'fireplace') {
      // Base grave quente + estalos aleatórios sutis
      const base = audio.createBufferSource();
      base.buffer = this.createNoiseBuffer(audio, 4, true);
      base.loop = true;
      const lp = audio.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 220;
      base.connect(lp).connect(masterGain);
      base.start();

      const timer = window.setInterval(() => {
        if (Math.random() > 0.45) return;
        const now = audio.currentTime;
        const osc = audio.createOscillator();
        const g = audio.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400 + Math.random() * 2400, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.08 + Math.random() * 0.08, now + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
        osc.connect(g).connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.04);
      }, 140);

      stops.push(() => {
        clearInterval(timer);
        try { base.stop(); } catch { /* noop */ }
      });
    } else if (track === 'space') {
      // Acorde drone suave (Fá#2, Dó#3, Sol#3)
      const freqs = [92.5, 138.59, 207.65];
      freqs.forEach((f, idx) => {
        const osc = audio.createOscillator();
        const g = audio.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;
        g.gain.value = idx === 0 ? 0.22 : 0.08;
        const lp = audio.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 420;
        osc.connect(lp).connect(g).connect(masterGain);
        osc.start();
        stops.push(() => {
          try { osc.stop(); } catch { /* noop */ }
        });
      });
    }

    return () => stops.forEach(fn => fn());
  }

  setVolume(track: AmbientTrack, volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    const existing = this.active.get(track);

    if (clamped <= 0.001) {
      if (existing && this.ctx) {
        const now = this.ctx.currentTime;
        existing.gain.gain.setTargetAtTime(0.0001, now, 0.08);
        const stopFn = existing.stop;
        this.active.delete(track);
        window.setTimeout(stopFn, 250);
      }
      return;
    }

    const audio = this.ensureContext();
    if (!audio) return;

    if (existing) {
      existing.gain.gain.setTargetAtTime(clamped * 0.45, audio.currentTime, 0.08);
      return;
    }

    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.setTargetAtTime(clamped * 0.45, audio.currentTime, 0.15);
    gain.connect(audio.destination);
    const stop = this.buildTrack(audio, track, gain);
    this.active.set(track, { gain, stop });
  }

  stopAll(): void {
    for (const track of Array.from(this.active.keys())) {
      this.setVolume(track, 0);
    }
  }
}

export const ambientEngine = new AmbientEngine();
