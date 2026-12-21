import { useEffect } from 'react';
import { triggerConfetti } from '../lib/celebrate';
import { playCelebration } from '../lib/sfx';
import { localDate } from '../lib/date';

export interface DailyProgress {
  focusDone: number;
  focusGoal: number;
  tasksDone: number;
  tasksTotal: number;
  habitsDone: number;
  habitsTotal: number;
}

interface DailyRingsProps {
  progress: DailyProgress;
  size?: number;
  showLegend?: boolean;
}

function Ring({
  radius,
  stroke,
  ratio,
  color,
  trackColor,
  center,
}: {
  radius: number;
  stroke: number;
  ratio: number;
  color: string;
  trackColor: string;
  center: number;
}) {
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, ratio));
  const offset = circumference * (1 - clamped);

  return (
    <g>
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={trackColor}
        strokeWidth={stroke}
      />
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{
          transition: 'stroke-dashoffset 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
          filter: clamped >= 1 ? `drop-shadow(0 0 6px ${color})` : undefined,
        }}
      />
    </g>
  );
}

/** Anéis concêntricos de progresso diário: Foco, Tarefas e Hábitos. */
export function DailyRings({ progress, size = 64, showLegend = true }: DailyRingsProps) {
  const focusRatio = progress.focusGoal > 0 ? progress.focusDone / progress.focusGoal : 0;
  const tasksRatio = progress.tasksTotal > 0 ? progress.tasksDone / progress.tasksTotal : 0;
  const habitsRatio = progress.habitsTotal > 0 ? progress.habitsDone / progress.habitsTotal : 0;

  const allClosed =
    progress.focusDone >= progress.focusGoal &&
    progress.tasksTotal > 0 &&
    progress.tasksDone >= progress.tasksTotal &&
    progress.habitsTotal > 0 &&
    progress.habitsDone >= progress.habitsTotal;

  useEffect(() => {
    if (!allClosed) return;
    const key = `orbit_rings_celebrated_${localDate()}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
    playCelebration();
    triggerConfetti();
  }, [allClosed]);

  const center = size / 2;
  const stroke = Math.max(4, Math.round(size * 0.095));
  const gap = stroke + 2.5;
  const r1 = center - stroke / 2 - 2;
  const r2 = r1 - gap;
  const r3 = r2 - gap;

  return (
    <div className="flex items-center gap-3.5">
      <div
        className="relative shrink-0"
        style={{ width: size, height: size }}
        title={`Foco: ${progress.focusDone}/${progress.focusGoal} · Tarefas: ${progress.tasksDone}/${progress.tasksTotal} · Hábitos: ${progress.habitsDone}/${progress.habitsTotal}`}
      >
        <svg width={size} height={size} className="-rotate-90">
          <Ring
            radius={r1}
            stroke={stroke}
            ratio={focusRatio}
            color="#818cf8"
            trackColor="rgba(129, 140, 248, 0.14)"
            center={center}
          />
          <Ring
            radius={r2}
            stroke={stroke}
            ratio={tasksRatio}
            color="#34d399"
            trackColor="rgba(52, 211, 153, 0.14)"
            center={center}
          />
          <Ring
            radius={r3}
            stroke={stroke}
            ratio={habitsRatio}
            color="#38bdf8"
            trackColor="rgba(56, 189, 248, 0.14)"
            center={center}
          />
        </svg>
      </div>

      {showLegend && (
        <div className="flex flex-col gap-0.5 text-[11px] leading-tight">
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-indigo-400 shrink-0" />
            <span className="text-slate-400">Foco</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {progress.focusDone}/{progress.focusGoal}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <span className="text-slate-400">Tarefas</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {progress.tasksDone}/{progress.tasksTotal}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
            <span className="text-slate-400">Hábitos</span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {progress.habitsDone}/{progress.habitsTotal}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
