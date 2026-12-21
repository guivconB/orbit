import { BrowserWindow, screen } from 'electron';
import path from 'path';
import { getMainWindow, isDev } from './window';
import type { HudState } from '../shared/api';

let hudWindow: BrowserWindow | null = null;
let lastHudState: HudState | null = null;

export function isHudWindowOpen(): boolean {
  return !!hudWindow && !hudWindow.isDestroyed();
}

export function getHudWindow(): BrowserWindow | null {
  return isHudWindowOpen() ? hudWindow : null;
}

export function updateHudState(state: HudState): void {
  lastHudState = state;
  getHudWindow()?.webContents.send('hud-state', state);
}

export function openHudWindow(): void {
  if (isHudWindowOpen()) {
    hudWindow?.show();
    return;
  }

  const display = screen.getPrimaryDisplay().workArea;
  const width = 360;
  const height = 64;
  const x = display.x + display.width - width - 20;
  const y = display.y + 20;

  hudWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      backgroundThrottling: false,
    },
  });

  if (isDev) {
    void hudWindow.loadURL('http://localhost:5173/?hud=1');
  } else {
    void hudWindow.loadFile(path.join(__dirname, '../dist/index.html'), { search: 'hud=1' });
  }

  hudWindow.once('ready-to-show', () => {
    hudWindow?.show();
    if (lastHudState) {
      hudWindow?.webContents.send('hud-state', lastHudState);
    }
    getMainWindow()?.webContents.send('hud-status', true);
  });

  hudWindow.on('closed', () => {
    hudWindow = null;
    getMainWindow()?.webContents.send('hud-status', false);
  });
}

export function closeHudWindow(): void {
  if (isHudWindowOpen()) {
    hudWindow?.close();
    hudWindow = null;
  }
}

export function toggleHudWindow(): boolean {
  if (isHudWindowOpen()) {
    closeHudWindow();
    return false;
  }
  openHudWindow();
  return true;
}
