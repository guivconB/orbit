import { Notification } from 'electron';
import { getMainWindow, showWindow } from './window';
import type { RitualMode } from '../shared/api';

let schedulerTimer: NodeJS.Timeout | null = null;
let lastMorningDate = '';
let lastEveningDate = '';

function localDateStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function triggerRitualNotification(mode: RitualMode, title: string, body: string) {
  try {
    const n = new Notification({ title, body });
    n.on('click', () => {
      showWindow();
      getMainWindow()?.webContents.send('open-ritual', mode);
    });
    n.show();
  } catch (err) {
    console.error('Falha ao enviar notificação de ritual:', err);
  }
}

function checkSchedule() {
  const now = new Date();
  const today = localDateStr(now);
  const hour = now.getHours();
  const minute = now.getMinutes();

  // Ritual Matinal: a partir das 08:30 (ou ao ligar entre 08:30 e 11:00)
  if ((hour > 8 || (hour === 8 && minute >= 30)) && hour < 11 && lastMorningDate !== today) {
    lastMorningDate = today;
    triggerRitualNotification(
      'morning',
      '☀️ Bom dia! Vamos planejar seu dia?',
      'Escolha suas 3 prioridades em 60 segundos no Orbit.',
    );
  }

  // Fechamento do Dia: a partir das 18:30 até 21:00
  if ((hour > 18 || (hour === 18 && minute >= 30)) && hour < 21 && lastEveningDate !== today) {
    lastEveningDate = today;
    triggerRitualNotification(
      'evening',
      '🌙 Fim de expediente — como foi o dia?',
      'Veja o que avançou hoje e feche seus hábitos.',
    );
  }
}

export function startDailyScheduler(): void {
  if (schedulerTimer) return;
  // Primeira checagem 25s após abrir para não competir com o boot do Windows.
  const initial = setTimeout(() => {
    checkSchedule();
    schedulerTimer = setInterval(checkSchedule, 60_000);
  }, 25_000);

  // Mantém referência limpa se encerrar antes dos 25s
  initial.unref();
}

export function stopDailyScheduler(): void {
  if (schedulerTimer) {
    clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
}
