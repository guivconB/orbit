// Efeitos sonoros táteis gerados via Web Audio API (100% offline, sem arquivos externos).

let ctx: AudioContext | null = null;
const SFX_KEY = 'orbit_sfx_enabled';

export function isSfxEnabled(): boolean {
  try {
    return localStorage.getItem(SFX_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function setSfxEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SFX_KEY, enabled ? 'on' : 'off');
  } catch {
    // ignore
  }
}

function getContext(): AudioContext | null {
  if (!isSfxEnabled()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  audio: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  volume = 0.12,
  type: OscillatorType = 'sine',
) {
  const now = audio.currentTime + startOffset;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Clique tátil e satisfatório ao concluir uma tarefa. */
export function playTaskComplete(): void {
  const audio = getContext();
  if (!audio) return;
  tone(audio, 523.25, 0, 0.14, 0.11, 'triangle'); // Dó5
  tone(audio, 783.99, 0.06, 0.22, 0.13, 'sine');  // Sol5
}

/** Gota suave ao marcar um hábito. */
export function playHabitCheck(): void {
  const audio = getContext();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(660, now + 0.09);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.12, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}

/** Acorde celebratório ao fechar os 3 anéis diários ou concluir o ritual. */
export function playCelebration(): void {
  const audio = getContext();
  if (!audio) return;
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((n, i) => tone(audio, n, i * 0.075, 0.45, 0.11, 'sine'));
}

/** Micro-clique discreto para interações de UI. */
export function playSoftTick(): void {
  const audio = getContext();
  if (!audio) return;
  tone(audio, 900, 0, 0.04, 0.04, 'sine');
}
