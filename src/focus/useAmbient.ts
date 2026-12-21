import { useContext } from 'react';
import { AmbientContext } from './AmbientContext';
import type { AmbientApi } from './AmbientContext';

export function useAmbient(): AmbientApi {
  const ctx = useContext(AmbientContext);
  if (!ctx) throw new Error('useAmbient precisa estar dentro de <AmbientProvider>');
  return ctx;
}
