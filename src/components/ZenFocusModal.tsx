import { useEffect, useState } from 'react';
import {
  X,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  CloudRain,
  Waves,
  Flame,
  Sparkles,
  Volume2,
  VolumeX,
  Radio,
} from 'lucide-react';
import clsx from 'clsx';
import type { Task } from '../../shared/models';
import { useFocus, useMusic } from '../focus/FocusContext';
import { formatClock } from '../focus/limits';
import { AMBIENT_META, AMBIENT_TRACKS } from '../focus/ambient';
import type { AmbientTrack } from '../focus/ambient';
import { useAmbient } from '../focus/useAmbient';
import { useCollection } from '../hooks/useCollection';
import { playTaskComplete } from '../lib/sfx';
import { FranklinAvatar } from './FranklinAvatar';

type ZenScene = 'orbital' | 'rain' | 'cafe' | 'aurora';

const SCENES: Record<ZenScene, { label: string; bg: string }> = {
  orbital: {
    label: 'Estação Orbital',
    bg: 'radial-gradient(circle at 25% 25%, rgba(99,102,241,0.22), transparent 50%), radial-gradient(circle at 75% 75%, rgba(56,189,248,0.16), transparent 55%), #050814',
  },
  rain: {
    label: 'Chuva Noturna',
    bg: 'radial-gradient(circle at 50% 15%, rgba(56,189,248,0.18), transparent 55%), radial-gradient(circle at 80% 80%, rgba(15,23,42,0.9), transparent 60%), #040b14',
  },
  cafe: {
    label: 'Cafeteria Quente',
    bg: 'radial-gradient(circle at 30% 30%, rgba(245,158,11,0.18), transparent 50%), radial-gradient(circle at 75% 70%, rgba(180,83,9,0.16), transparent 55%), #110905',
  },
  aurora: {
    label: 'Aurora Boreal',
    bg: 'radial-gradient(circle at 25% 20%, rgba(16,185,129,0.22), transparent 50%), radial-gradient(circle at 75% 30%, rgba(139,92,246,0.18), transparent 55%), #03100d',
  },
};

const TRACK_ICON: Record<AmbientTrack, typeof CloudRain> = {
  rain: CloudRain,
  brown: Waves,
  fireplace: Flame,
  space: Sparkles,
};

interface ZenFocusModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ZenFocusModal({ isOpen, onClose }: ZenFocusModalProps) {
  const { mode, isLongBreak, timeLeft, total, isRunning, toggle, reset, switchMode } = useFocus();
  const { playLofi } = useMusic();
  const { volumes, setTrackVolume, toggleTrack, stopAll, isAnyPlaying } = useAmbient();
  const { items: tasks, mutate } = useCollection<Task>('tasks', api => api.getTasks());

  const [scene, setScene] = useState<ZenScene>(() => {
    const saved = localStorage.getItem('orbit_zen_scene') as ZenScene | null;
    return saved && saved in SCENES ? saved : 'orbital';
  });

  useEffect(() => {
    localStorage.setItem('orbit_zen_scene', scene);
  }, [scene]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.code === 'Space' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose, toggle]);

  if (!isOpen) return null;

  const activeTask =
    tasks.find(t => t.status === 'todo' && t.priority === 'high') ??
    tasks.find(t => t.status === 'todo');

  const completeCurrentTask = () => {
    if (!activeTask || !window.electronAPI) return;
    const api = window.electronAPI;
    playTaskComplete();
    mutate(
      list => list.map(t => (t.id === activeTask.id ? { ...t, status: 'done' } : t)),
      () => api.updateTaskStatus(activeTask.id, 'done'),
    );
  };

  const progress = total > 0 ? Math.max(0, Math.min(1, 1 - timeLeft / total)) : 0;
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between p-6 md:p-10 text-white select-none transition-all duration-700"
      style={{ background: SCENES[scene].bg }}
    >
      {/* Topo: Cenários + Fechar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FranklinAvatar mood={isRunning ? 'focusing' : 'idle'} size={38} />
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-white/70">Cabine de Foco</div>
            <div className="text-[11px] text-white/45">Espaço para pausar/retomar · Esc para sair</div>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-black/35 backdrop-blur-md border border-white/10 rounded-xl p-1">
            {(Object.keys(SCENES) as ZenScene[]).map(key => (
              <button
                key={key}
                onClick={() => setScene(key)}
                className={clsx(
                  'px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer',
                  scene === key ? 'bg-white/15 text-white' : 'text-white/55 hover:text-white/90',
                )}
              >
                {SCENES[key].label}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-black/35 border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Sair do Modo Zen"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      {/* Centro: Timer + Tarefa atual */}
      <div className="flex flex-col items-center justify-center gap-6 my-auto">
        <div className="flex items-center gap-2 bg-black/30 border border-white/10 rounded-full p-1">
          <button
            onClick={() => switchMode('work')}
            className={clsx(
              'px-4 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer',
              mode === 'work' ? 'bg-accent text-white' : 'text-white/60 hover:text-white',
            )}
          >
            Foco
          </button>
          <button
            onClick={() => switchMode('break')}
            className={clsx(
              'px-4 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer',
              mode === 'break' ? 'bg-emerald-500/80 text-white' : 'text-white/60 hover:text-white',
            )}
          >
            {isLongBreak ? 'Pausa Longa' : 'Pausa'}
          </button>
        </div>

        <div className="relative flex items-center justify-center w-[256px] h-[256px]">
          <svg width="256" height="256" className="-rotate-90">
            <circle
              cx="128"
              cy="128"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="8"
            />
            <circle
              cx="128"
              cy="128"
              r={radius}
              fill="none"
              stroke={mode === 'work' ? '#818cf8' : '#34d399'}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 0.5s linear',
                filter: `drop-shadow(0 0 12px ${mode === 'work' ? 'rgba(129,140,248,0.45)' : 'rgba(52,211,153,0.45)'})`,
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-6xl font-bold font-mono tabular-nums tracking-tight">
              {formatClock(timeLeft)}
            </div>
            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={toggle}
                className="w-12 h-12 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center transition-all cursor-pointer"
                aria-label={isRunning ? 'Pausar foco' : 'Iniciar foco'}
              >
                {isRunning ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
              </button>
              <button
                onClick={reset}
                className="w-10 h-10 rounded-2xl bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center text-white/75 transition-all cursor-pointer"
                aria-label="Reiniciar timer"
              >
                <RotateCcw size={16} />
              </button>
            </div>
          </div>
        </div>

        {activeTask && (
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-black/35 backdrop-blur-md border border-white/10 max-w-md">
            <button
              onClick={completeCurrentTask}
              className="text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer shrink-0"
              title="Concluir esta tarefa"
            >
              <CheckCircle2 size={20} />
            </button>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-wider text-white/45 font-semibold">Focando em</div>
              <div className="text-sm font-medium text-white truncate">{activeTask.title}</div>
            </div>
          </div>
        )}
      </div>

      {/* Rodapé: Mixer de Sons Ambiente + Lo-Fi */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-black/35 backdrop-blur-md border border-white/10 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white/75 mr-1">
            {isAnyPlaying ? <Volume2 size={15} className="text-accent" /> : <VolumeX size={15} className="text-white/45" />}
            <span>Ambiente</span>
          </div>

          {AMBIENT_TRACKS.map(track => {
            const Icon = TRACK_ICON[track];
            const vol = volumes[track];
            const active = vol > 0.01;
            return (
              <div
                key={track}
                className={clsx(
                  'flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-colors',
                  active ? 'bg-white/12 border-white/25' : 'bg-white/[0.03] border-white/[0.07]',
                )}
              >
                <button
                  onClick={() => toggleTrack(track)}
                  className="flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  title={AMBIENT_META[track].description}
                >
                  <Icon size={14} className={active ? 'text-accent' : 'text-white/50'} />
                  <span className={active ? 'text-white' : 'text-white/60'}>{AMBIENT_META[track].label}</span>
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={vol}
                  onChange={e => setTrackVolume(track, parseFloat(e.target.value))}
                  className="w-14 accent-indigo-400 cursor-pointer"
                  aria-label={`Volume de ${AMBIENT_META[track].label}`}
                />
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {isAnyPlaying && (
            <button
              onClick={stopAll}
              className="px-2.5 py-1.5 rounded-xl text-xs text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              Silenciar
            </button>
          )}
          <button
            onClick={() => {
              playLofi();
              onClose();
            }}
            className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Abrir rádio Lo-Fi no player"
          >
            <Radio size={14} />
            <span>Rádio Lo-Fi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
