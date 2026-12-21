import { useState } from 'react';
import { X, Sunrise, Moon, CheckCircle2, Circle, Plus, Sparkles, Flame } from 'lucide-react';
import clsx from 'clsx';
import type { Habit, Task } from '../../shared/models';
import { useCollection } from '../hooks/useCollection';
import { useFocus } from '../focus/FocusContext';
import { localDate } from '../lib/date';
import { playCelebration, playHabitCheck, playTaskComplete } from '../lib/sfx';
import { triggerConfetti } from '../lib/celebrate';
import { toast } from '../lib/toast';
import { FranklinAvatar } from './FranklinAvatar';

interface DailyRitualModalProps {
  isOpen: boolean;
  initialMode: 'morning' | 'evening';
  onClose: () => void;
  onStartZen?: () => void;
}

export function DailyRitualModal({ isOpen, initialMode, onClose, onStartZen }: DailyRitualModalProps) {
  const [mode, setMode] = useState<'morning' | 'evening'>(initialMode);
  const { items: tasks, mutate: mutateTasks } = useCollection<Task>('tasks', api => api.getTasks());
  const { items: habits, mutate: mutateHabits } = useCollection<Habit>('habits', api => api.getHabits());
  const { completedCycles, start } = useFocus();

  const [newPriorityTitle, setNewPriorityTitle] = useState('');
  const [reflection, setReflection] = useState('');
  const [startFocusNow, setStartFocusNow] = useState(false);

  if (!isOpen) return null;

  const today = localDate();
  const pendingTasks = tasks.filter(t => t.status === 'todo');
  const doneTasks = tasks.filter(t => t.status === 'done');
  const highTasks = pendingTasks.filter(t => t.priority === 'high');
  const habitsDoneToday = habits.filter(h => h.logs.includes(today)).length;

  const togglePriority = (task: Task) => {
    const api = window.electronAPI;
    if (!api) return;
    const nextPriority = task.priority === 'high' ? 'normal' : 'high';
    mutateTasks(
      list => list.map(t => (t.id === task.id ? { ...t, priority: nextPriority } : t)),
      () => api.updateTask(task.id, { priority: nextPriority }),
    );
  };

  const handleAddPriority = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newPriorityTitle.trim();
    const api = window.electronAPI;
    if (!title || !api) return;
    setNewPriorityTitle('');
    mutateTasks(null, () => api.addTask({ title, status: 'todo', priority: 'high' }));
  };

  const toggleHabitToday = (habit: Habit) => {
    const api = window.electronAPI;
    if (!api) return;
    const willCheck = !habit.logs.includes(today);
    if (willCheck) playHabitCheck();
    mutateHabits(
      list =>
        list.map(h =>
          h.id === habit.id
            ? { ...h, logs: willCheck ? [...h.logs, today] : h.logs.filter(d => d !== today) }
            : h,
        ),
      () => api.toggleHabitLog(habit.id, today),
    );
  };

  const finishMorning = () => {
    playTaskComplete();
    if (startFocusNow) {
      start({ mode: 'work' });
      onClose();
      onStartZen?.();
      return;
    }
    toast.success('Dia planejado! Vamos nessa.');
    onClose();
  };

  const finishEvening = async () => {
    const text = reflection.trim();
    if (text && window.electronAPI) {
      try {
        const current = await window.electronAPI.getNote();
        const stamp = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(new Date());
        const nextNote = `${current ? current.trimEnd() + '\n\n' : ''}🌙 Fechamento ${stamp}: ${text}`;
        await window.electronAPI.saveNote(nextNote);
      } catch {
        // segue o fechamento mesmo se falhar ao salvar nota
      }
    }
    playCelebration();
    triggerConfetti();
    toast.success('Dia encerrado! Bom descanso.');
    setReflection('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4" onClick={onClose}>
      <div
        className="w-full max-w-lg orbit-card p-6 relative border border-white/15 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Fechar ritual"
        >
          <X size={16} />
        </button>

        {/* Seletor Matinal / Fechamento */}
        <div className="flex items-center gap-3 mb-5">
          <FranklinAvatar mood={mode === 'morning' ? 'idle' : 'celebrating'} size={44} />
          <div>
            <div className="flex items-center gap-2 bg-black/30 p-1 rounded-xl border border-white/[0.06] w-fit">
              <button
                onClick={() => setMode('morning')}
                className={clsx(
                  'px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer',
                  mode === 'morning' ? 'bg-amber-500/20 text-amber-200' : 'text-slate-400 hover:text-slate-200',
                )}
              >
                <Sunrise size={13} />
                Ritual Matinal
              </button>
              <button
                onClick={() => setMode('evening')}
                className={clsx(
                  'px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer',
                  mode === 'evening' ? 'bg-indigo-500/25 text-indigo-200' : 'text-slate-400 hover:text-slate-200',
                )}
              >
                <Moon size={13} />
                Fechamento
              </button>
            </div>
          </div>
        </div>

        {mode === 'morning' ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-white">Quais são as prioridades de hoje?</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Destaque até 3 tarefas principais ({highTasks.length}/3 marcadas como prioridade alta).
              </p>
            </div>

            <form onSubmit={handleAddPriority} className="flex gap-2">
              <input
                type="text"
                placeholder="Adicionar nova prioridade para hoje..."
                value={newPriorityTitle}
                onChange={e => setNewPriorityTitle(e.target.value)}
                className="flex-1 bg-black/35 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} />
                Criar
              </button>
            </form>

            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
              {pendingTasks.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">Nenhuma tarefa pendente. Adicione uma acima!</p>
              ) : (
                pendingTasks.slice(0, 8).map(t => (
                  <button
                    key={t.id}
                    onClick={() => togglePriority(t)}
                    className={clsx(
                      'w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left text-xs transition-all cursor-pointer',
                      t.priority === 'high'
                        ? 'bg-amber-500/12 border-amber-400/35 text-amber-100'
                        : 'bg-white/[0.03] border-white/[0.06] text-slate-300 hover:bg-white/[0.06]',
                    )}
                  >
                    <span className="truncate pr-2">{t.title}</span>
                    <span className="flex items-center gap-1 text-[10px] font-semibold shrink-0">
                      <Flame size={12} className={t.priority === 'high' ? 'text-amber-400' : 'text-slate-600'} />
                      {t.priority === 'high' ? 'Prioridade' : 'Normal'}
                    </span>
                  </button>
                ))
              )}
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={startFocusNow}
                onChange={e => setStartFocusNow(e.target.checked)}
                className="accent-indigo-500 rounded"
              />
              <span>Já iniciar um Pomodoro no Modo Zen ao começar</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={finishMorning}
                className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles size={14} />
                Começar o dia
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-white">Resumo do seu dia</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Veja o que avançou hoje e registre uma linha antes de descansar.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center">
                <div className="text-xl font-bold font-mono text-indigo-300">{completedCycles}</div>
                <div className="text-[11px] text-slate-400">Ciclos de foco</div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center">
                <div className="text-xl font-bold font-mono text-emerald-300">{doneTasks.length}</div>
                <div className="text-[11px] text-slate-400">Tarefas feitas</div>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.07] p-3 text-center">
                <div className="text-xl font-bold font-mono text-sky-300">
                  {habitsDoneToday}/{habits.length}
                </div>
                <div className="text-[11px] text-slate-400">Hábitos hoje</div>
              </div>
            </div>

            {habits.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Hábitos de hoje</div>
                <div className="flex flex-wrap gap-1.5">
                  {habits.map(h => {
                    const done = h.logs.includes(today);
                    return (
                      <button
                        key={h.id}
                        onClick={() => toggleHabitToday(h)}
                        className={clsx(
                          'px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border transition-colors cursor-pointer',
                          done
                            ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                            : 'bg-white/[0.03] border-white/[0.07] text-slate-400 hover:text-white',
                        )}
                      >
                        {done ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                        <span>{h.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Uma linha sobre hoje (vai para o Bloco de Notas)
              </label>
              <input
                type="text"
                placeholder="Ex: Avancei bem no módulo X, amanhã reviso Y..."
                value={reflection}
                onChange={e => setReflection(e.target.value)}
                className="w-full bg-black/35 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-accent"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={finishEvening}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Moon size={14} />
                Encerrar o dia
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
