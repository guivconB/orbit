import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { SettingsProvider } from './hooks/useSettings'
import { FocusProvider } from './focus/FocusContext'
import { AmbientProvider } from './focus/AmbientContext'
import { MiniHud } from './components/MiniHud'

const isHud = new URLSearchParams(window.location.search).get('hud') === '1';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {isHud ? (
      <MiniHud />
    ) : (
      <SettingsProvider>
        <FocusProvider>
          <AmbientProvider>
            <App />
          </AmbientProvider>
        </FocusProvider>
      </SettingsProvider>
    )}
  </StrictMode>,
)
