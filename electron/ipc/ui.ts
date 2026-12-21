import { ipcMain, Notification } from 'electron';
import { getMainWindow, showWindow } from '../window';
import { str } from '../validate';
import { setTrayTooltip } from '../tray';
import { closeHudWindow, isHudWindowOpen, toggleHudWindow, updateHudState } from '../hud';
import type { HudAction, HudState } from '../../shared/api';

export function registerUiHandlers() {
  ipcMain.on('show-notification', (_e, payload: { title?: unknown; body?: unknown }) => {
    try {
      new Notification({ title: str(payload?.title, 'title', 200), body: str(payload?.body ?? '', 'body', 1000) }).show();
    } catch (err) {
      console.error(err);
    }
  });

  ipcMain.on('change-theme', (_e, color: unknown) => {
    if (typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)) {
      getMainWindow()?.setTitleBarOverlay({ color });
    }
  });

  // Pomodoro: progresso no ícone da barra de tarefas e tempo restante na bandeja.
  ipcMain.on('focus-progress', (_e, state: { progress?: unknown; label?: unknown }) => {
    const win = getMainWindow();
    const progress = typeof state?.progress === 'number' && state.progress >= 0 && state.progress <= 1 ? state.progress : null;
    win?.setProgressBar(progress ?? -1);
    setTrayTooltip(typeof state?.label === 'string' ? state.label.slice(0, 80) : '');
  });

  ipcMain.on('toggle-fullscreen', () => {
    const win = getMainWindow();
    if (win) win.setFullScreen(!win.isFullScreen());
  });

  ipcMain.handle('toggle-hud', () => toggleHudWindow());
  ipcMain.handle('is-hud-open', () => isHudWindowOpen());

  ipcMain.on('hud-state', (_e, state: HudState) => {
    if (!state || typeof state !== 'object') return;
    updateHudState({
      timeLabel: typeof state.timeLabel === 'string' ? state.timeLabel.slice(0, 16) : '25:00',
      isRunning: Boolean(state.isRunning),
      mode: state.mode === 'break' ? 'break' : 'work',
      taskTitle: typeof state.taskTitle === 'string' ? state.taskTitle.slice(0, 120) : null,
      taskId: typeof state.taskId === 'number' ? state.taskId : null,
    });
  });

  ipcMain.on('hud-action', (_e, action: HudAction) => {
    if (action === 'expand-main') {
      showWindow();
      return;
    }
    if (action === 'close-hud') {
      closeHudWindow();
      return;
    }
    if (action === 'toggle-focus' || action === 'complete-task') {
      getMainWindow()?.webContents.send('hud-action', action);
    }
  });
}
