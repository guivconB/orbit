import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AMBIENT_TRACKS, ambientEngine } from './ambient';
import type { AmbientTrack } from './ambient';

export type AmbientVolumes = Record<AmbientTrack, number>;

export interface AmbientApi {
  volumes: AmbientVolumes;
  isAnyPlaying: boolean;
  setTrackVolume: (track: AmbientTrack, volume: number) => void;
  toggleTrack: (track: AmbientTrack) => void;
  stopAll: () => void;
}

const DEFAULT_VOLUMES: AmbientVolumes = {
  rain: 0,
  brown: 0,
  fireplace: 0,
  space: 0,
};

export const AmbientContext = createContext<AmbientApi | null>(null);

export function AmbientProvider({ children }: { children: ReactNode }) {
  const [volumes, setVolumes] = useState<AmbientVolumes>(DEFAULT_VOLUMES);

  const setTrackVolume = useCallback((track: AmbientTrack, volume: number) => {
    const clamped = Math.max(0, Math.min(1, volume));
    ambientEngine.setVolume(track, clamped);
    setVolumes(prev => ({ ...prev, [track]: clamped }));
  }, []);

  const toggleTrack = useCallback((track: AmbientTrack) => {
    setVolumes(prev => {
      const next = prev[track] > 0.01 ? 0 : 0.55;
      ambientEngine.setVolume(track, next);
      return { ...prev, [track]: next };
    });
  }, []);

  const stopAll = useCallback(() => {
    ambientEngine.stopAll();
    setVolumes(DEFAULT_VOLUMES);
  }, []);

  useEffect(() => {
    return () => ambientEngine.stopAll();
  }, []);

  const isAnyPlaying = useMemo(
    () => AMBIENT_TRACKS.some(t => volumes[t] > 0.01),
    [volumes],
  );

  const value = useMemo<AmbientApi>(
    () => ({ volumes, isAnyPlaying, setTrackVolume, toggleTrack, stopAll }),
    [volumes, isAnyPlaying, setTrackVolume, toggleTrack, stopAll],
  );

  return <AmbientContext.Provider value={value}>{children}</AmbientContext.Provider>;
}
