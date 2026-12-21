import { useMemo } from 'react';
import { Sparkles, Sunrise, Moon, PictureInPicture2 } from 'lucide-react';
import type { Habit, Task } from '../../shared/models';
import { useCollection } from '../hooks/useCollection';
import { useFocus } from '../focus/FocusContext';
import { localDate } from '../lib/date';
import { DailyRings } from './DailyRings';
import type { DailyProgress } from './DailyRings';
import { FranklinAvatar } from './FranklinAvatar';
import type { FranklinMood } from './FranklinAvatar';

interface GreetingBannerProps {
  onOpenZen: () => void;
  onOpenRitual: (mode: 'morning' | 'evening') => void;
  onToggleHud: () => void;
  isHudOpen: boolean;
}

export function GreetingBanner({ onOpenZen, onOpenRitual, onToggleHud, isHudOpen }: GreetingBannerProps) {
  const { items: tasks } = useCollection<Task>('tasks', api => api.getTasks());
  const { items: habits } = useCollection<Habit>('habits', api => api.getHabits());
  const { isRunning, completedCycles, mode } = useFocus();

  const today = localDate();
  const hour = new Date().getHours();

  const progress = useMemo<DailyProgress>(() => {
    const activeTasks = tasks.filter(t => t.status === 'todo' || t.status === 'done');
    const tasksDone = activeTasks.filter(t => t.status === 'done').length;
    const habitsDone = habits.filter(h => h.logs.includes(today)).length;
    return {
      focusDone: completedCycles,
      focusGoal: 4,
      tasksDone,
      tasksTotal: activeTasks.length,
      habitsDone,
      habitsTotal: habits.length,
    };
  }, [tasks, habits, completedCycles, today]);

  const greeting =
    hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

  const allClosed =
    progress.focusDone >= progress.focusGoal &&
    progress.tasksTotal > 0 &&
    progress.tasksDone >= progress.tasksTotal &&
    progress.habitsTotal > 0 &&
    progress.habitsDone >= progress.habitsTotal;

  const mood: FranklinMood = allClosed
    ? 'celebrating'
    : isRunning
      ? 'focusing'
      : hour >= 19
        ? 'evening'
        : 'idle';

  const nextHighTask = tasks.find(t => t.status === 'todo' && t.priority === 'high') ?? tasks.find(t => t.status === 'todo');
  const pendingHabits = progress.habitsTotal - progress.habitsDone;

  const franklinMessage = useMemo(() => {
    if (allClosed) return 'Todos os anéis fechados hoje. Excelente ritmo!';
    if (isRunning && mode === 'work') {
      return nextHighTask
        ? `Em foco agora: "${nextHighTask.title}"`
        : 'Ciclo de foco ativo. Mantenha o ritmo!';
    }
    if (isRunning) return 'Pausa ativa — respire, alongue-se e tome água.';
    if (hour < 11 && progress.tasksTotal > 0 && progress.tasksDone === 0) {
      return 'Que tal escolher suas 3 prioridades no Ritual Matinal?';
    }
    if (hour >= 18 && (progress.tasksDone > 0 || progress.focusDone > 0)) {
      return 'Fim de dia chegando — faça um fechamento rápido de 1 min.';
    }
    if (nextHighTask) {
      return `Próximo passo sugerido: "${nextHighTask.title}"`;
    }
    if (pendingHabits > 0) {
      return `Você ainda tem ${pendingHabits} ${pendingHabits === 1 ? 'hábito pendente' : 'hábitos pendentes'} hoje.`;
    }
    return 'Painel pronto. Use Ctrl+K para agir sem tirar as mãos do teclado.';
  }, [allClosed, isRunning, mode, nextHighTask, hour, progress.tasksTotal, progress.tasksDone, progress.focusDone, pendingHabits]);

  const defaultRitual: 'morning' | 'evening' = hour >= 17 ? 'evening' : 'morning';

  return (
    <section className="max-w-[1440px] mx-auto mb-5 orbit-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <FranklinAvatar mood={mood} size={46} />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-white tracking-tight">{greeting}</h1>
            <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
              {new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' }).format(new Date())}
            </span>
          </div>
          <p className="text-xs text-slate-300/90 truncate max-w-[460px] mt-0.5">
            {franklinMessage}
          </p>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-5">
        <DailyRings progress={progress} size={56} />

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenRitual(defaultRitual)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
            title={defaultRitual === 'morning' ? 'Abrir Ritual Matinal' : 'Abrir Fechamento do Dia'}
          >
            {defaultRitual === 'morning' ? <Sunrise size={14} className="text-amber-300" /> : <Moon size={14} className="text-indigo-300" />}
            <span>{defaultRitual === 'morning' ? 'Ritual' : 'Fechamento'}</span>
          </button>

          <button
            onClick={onOpenZen}
            className="px-3 py-1.5 rounded-xl text-xs font-medium bg-accent/20 hover:bg-accent/30 border border-accent/35 text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Entrar na Cabine de Foco (Modo Zen)"
          >
            <Sparkles size={14} className="text-accent" />
            <span>Modo Zen</span>
          </button>

          <button
            onClick={onToggleHud}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-colors cursor-pointer ${
              isHudOpen
                ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                : 'bg-white/[0.05] hover:bg-white/[0.1] border-white/[0.08] text-slate-300'
            }`}
            title="Fixar Mini-HUD flutuante na tela"
          >
            <PictureInPicture2 size={14} />
            <span>Mini-HUD</span>
          </button>
        </div>
      </div>
    </section>
  );
}
