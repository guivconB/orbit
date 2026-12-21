// Barramento leve para disparar celebrações visuais (confete sutil) de qualquer lugar do app.

type Listener = () => void;
const listeners = new Set<Listener>();

export function triggerConfetti(): void {
  listeners.forEach(fn => fn());
}

export function onConfetti(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
