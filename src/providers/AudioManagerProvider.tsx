"use client";

import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";

const VOLUME_KEY = "meloclash:volume";
const DEFAULT_VOLUME = 0.82;

export type AudioStatus = "ended" | "error" | "idle" | "loading" | "metadata" | "paused" | "playing";

type AudioManagerState = {
  activeId: string | null;
  currentTime: number;
  duration: number;
  error: string;
  isMuted: boolean;
  retryCount: number;
  status: AudioStatus;
  volume: number;
};

type AudioManagerContextValue = AudioManagerState & {
  canRetry: (id: string, limit?: number) => boolean;
  markEnded: (id: string) => void;
  mute: () => void;
  pause: (id?: string) => void;
  play: (id: string, audio: HTMLAudioElement) => Promise<void>;
  replay: (id: string, audio: HTMLAudioElement) => Promise<void>;
  reset: (id: string, duration?: number) => void;
  seek: (id: string, audio: HTMLAudioElement, time: number) => void;
  setDuration: (id: string, duration: number) => void;
  setPlaybackError: (id: string, message?: string) => void;
  setTime: (id: string, time: number) => void;
  setVolume: (volume: number) => void;
  stop: (id?: string) => void;
  unmute: () => void;
};

const AudioManagerContext = createContext<AudioManagerContextValue | null>(null);

function readInitialVolume() {
  if (typeof window === "undefined") {
    return DEFAULT_VOLUME;
  }

  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    const parsed = raw ? Number.parseFloat(raw) : DEFAULT_VOLUME;
    return Number.isFinite(parsed) ? Math.min(1, Math.max(0, parsed)) : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

function persistVolume(volume: number) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(VOLUME_KEY, String(volume));
  } catch {
    // Storage can be unavailable in private contexts; audio still works.
  }
}

export function AudioManagerProvider({ children }: { children: ReactNode }) {
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<AudioManagerState>(() => ({
    activeId: null,
    currentTime: 0,
    duration: 30,
    error: "",
    isMuted: false,
    retryCount: 0,
    status: "idle",
    volume: readInitialVolume()
  }));

  const applyVolume = useCallback((audio: HTMLAudioElement, volume: number, muted: boolean) => {
    audio.volume = muted ? 0 : volume;
    audio.muted = muted;
  }, []);

  const pause = useCallback((id?: string) => {
    const audio = activeAudioRef.current;
    if (!audio || (id && state.activeId !== id)) {
      return;
    }

    audio.pause();
    setState((current) => (id && current.activeId !== id ? current : { ...current, status: "paused" }));
  }, [state.activeId]);

  const stop = useCallback((id?: string) => {
    const audio = activeAudioRef.current;
    if (!audio || (id && state.activeId !== id)) {
      return;
    }

    audio.pause();
    audio.currentTime = 0;
    if (!id || state.activeId === id) {
      activeAudioRef.current = null;
    }
    setState((current) => (id && current.activeId !== id ? current : { ...current, activeId: null, currentTime: 0, status: "idle" }));
  }, [state.activeId]);

  const play = useCallback(
    async (id: string, audio: HTMLAudioElement) => {
      if (activeAudioRef.current && activeAudioRef.current !== audio) {
        activeAudioRef.current.pause();
      }

      activeAudioRef.current = audio;
      applyVolume(audio, state.volume, state.isMuted);
      setState((current) => ({
        ...current,
        activeId: id,
        currentTime: audio.currentTime || 0,
        duration: Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : current.duration,
        error: "",
        status: "loading"
      }));

      try {
        await audio.play();
        setState((current) => ({ ...current, activeId: id, status: "playing" }));
      } catch {
        setState((current) => ({ ...current, activeId: id, error: "Lecture impossible", retryCount: current.retryCount + 1, status: "error" }));
        throw new Error("AUDIO_PLAY_FAILED");
      }
    },
    [applyVolume, state.isMuted, state.volume]
  );

  const replay = useCallback(
    async (id: string, audio: HTMLAudioElement) => {
      audio.currentTime = 0;
      setState((current) => ({ ...current, activeId: id, currentTime: 0 }));
      await play(id, audio);
    },
    [play]
  );

  const seek = useCallback((id: string, audio: HTMLAudioElement, time: number) => {
    const nextTime = Math.max(0, Math.min(time, Number.isFinite(audio.duration) ? audio.duration : time));
    audio.currentTime = nextTime;
    setState((current) => ({ ...current, activeId: id, currentTime: nextTime }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    const nextVolume = Math.min(1, Math.max(0, volume));
    setState((current) => {
      if (activeAudioRef.current) {
        applyVolume(activeAudioRef.current, nextVolume, nextVolume === 0 ? true : current.isMuted);
      }
      persistVolume(nextVolume);
      return { ...current, isMuted: nextVolume === 0 ? true : current.isMuted, volume: nextVolume };
    });
  }, [applyVolume]);

  const mute = useCallback(() => {
    setState((current) => {
      if (activeAudioRef.current) {
        applyVolume(activeAudioRef.current, current.volume, true);
      }
      return { ...current, isMuted: true };
    });
  }, [applyVolume]);

  const unmute = useCallback(() => {
    setState((current) => {
      if (activeAudioRef.current) {
        applyVolume(activeAudioRef.current, current.volume || DEFAULT_VOLUME, false);
      }
      return { ...current, isMuted: false, volume: current.volume || DEFAULT_VOLUME };
    });
  }, [applyVolume]);

  const reset = useCallback((id: string, duration = 30) => {
    if (state.activeId === id && activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.currentTime = 0;
    }
    setState((current) => ({
      ...current,
      activeId: id,
      currentTime: 0,
      duration,
      error: "",
      retryCount: 0,
      status: "loading"
    }));
  }, [state.activeId]);

  const setDuration = useCallback((id: string, duration: number) => {
    setState((current) => (current.activeId === id ? { ...current, duration, status: current.status === "loading" ? "metadata" : current.status } : current));
  }, []);

  const setTime = useCallback((id: string, time: number) => {
    setState((current) => (current.activeId === id ? { ...current, currentTime: time } : current));
  }, []);

  const setPlaybackError = useCallback((id: string, message = "Preview indisponible") => {
    setState((current) => ({
      ...current,
      activeId: id,
      error: message,
      retryCount: current.activeId === id ? current.retryCount + 1 : 1,
      status: "error"
    }));
  }, []);

  const markEnded = useCallback((id: string) => {
    setState((current) => (current.activeId === id ? { ...current, status: "ended" } : current));
  }, []);

  const canRetry = useCallback(
    (id: string, limit = 2) => state.activeId !== id || state.retryCount < limit,
    [state.activeId, state.retryCount]
  );

  const value = useMemo<AudioManagerContextValue>(
    () => ({
      ...state,
      canRetry,
      markEnded,
      mute,
      pause,
      play,
      replay,
      reset,
      seek,
      setDuration,
      setPlaybackError,
      setTime,
      setVolume,
      stop,
      unmute
    }),
    [canRetry, markEnded, mute, pause, play, replay, reset, seek, setDuration, setPlaybackError, setTime, setVolume, state, stop, unmute]
  );

  return <AudioManagerContext.Provider value={value}>{children}</AudioManagerContext.Provider>;
}

export function useAudioManager() {
  const context = useContext(AudioManagerContext);
  if (!context) {
    throw new Error("useAudioManager must be used within AudioManagerProvider");
  }
  return context;
}
