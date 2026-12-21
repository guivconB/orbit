import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Play, Pause, CheckCircle2, Maximize2, X } from 'lucide-react';
import type { HudState } from '../../shared/api';

const DRAG = { WebkitAppRegion: 'drag' } as CSSProperties;
const NO_DRAG = { WebkitAppRegion: 'no-drag' } as CSSProperties;

const INITIAL_STATE: HudState = {
  timeLabel: '25:00',
  isRunning: false,
  mode: 'work',
  taskTitle: null,
  taskId: null,
};

/** Barra flutuante compacta (Always-on-Top) exibida na janela ?hud=1. */
export function MiniHud() {
  const [state, setState] = useState<HudState>(INITIAL_STATE);

  useEffect(() => {
    document.documentElement.style.background = 'transparent';
    document.body.style.background = 'transparent';
    const unsub = window.electronAPI?.onHudState(next => setState(next));
    return () => unsub?.();
  }, []);

  const send = (action: 'toggle-focus' | 'complete-task' | 'expand-main' | 'close-hud') => {
    window.electronAPI?.sendHudAction(action);
  };

  return (
    <div
      className="h-screen w-screen flex items-center px-3 py-1.5 select-none"
      style={DRAG}
    >
      <div className="w-full h-12 rounded-2xl bg-slate-950/88 backdrop-blur-xl border border-white/15 shadow-2xl px-3 flex items-center justify-between gap-2.5 text-white">
        {/* Timer + Play/Pause */}
        <div className="flex items-center gap-2 shrink-0" style={NO_DRAG}>
          <span
            className={`w-2 h-2 rounded-full ${
              state.isRunning
                ? state.mode === 'work'
                  ? 'bg-indigo-400 animate-pulse'
                  : 'bg-emerald-400 animate-pulse'
                : 'bg-slate-500'
            }`}
          />
          <span className="font-mono text-sm font-bold tabular-nums tracking-tight">
            {state.timeLabel}
          </span>
          <button
            onClick={() => send('toggle-focus')}
            className="w-7 h-7 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            title={state.isRunning ? 'Pausar' : 'Iniciar'}
          >
            {state.isRunning ? <Pause size={13} /> : <Play size={13} className="ml-0.5" />}
          </button>
        </div>

        {/* Tarefa principal */}
        <div className="flex-1 min-w-0 flex items-center gap-1.5" style={NO_DRAG}>
          {state.taskTitle ? (
            <>
              <button
                onClick={() => send('complete-task')}
                className="text-emerald-400 hover:text-emerald-300 shrink-0 cursor-pointer"
                title="Concluir tarefa atual"
              >
                <CheckCircle2 size={15} />
              </button>
              <span className="text-xs text-slate-200 truncate">{state.taskTitle}</span>
            </>
          ) : (
            <span className="text-[11px] text-slate-400 truncate">Orbit Mini-HUD</span>
          )}
        </div>

        {/* Expandir / Fechar */}
        <div className="flex items-center gap-1 shrink-0" style={NO_DRAG}>
          <button
            onClick={() => send('expand-main')}
            className="w-7 h-7 rounded-xl hover:bg-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Abrir Orbit"
          >
            <Maximize2 size={13} />
          </button>
          <button
            onClick={() => send('close-hud')}
            className="w-7 h-7 rounded-xl hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Fechar Mini-HUD"
          >
            <X size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
