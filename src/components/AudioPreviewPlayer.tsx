"use client";

import { Pause, Play, RotateCcw, Volume1, Volume2, VolumeX } from "lucide-react";
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import type { NormalizedTrack } from "@/types/music";
import { Button } from "@/components/ui/Button";
import { useAudioManager } from "@/providers/AudioManagerProvider";

export type AudioPreviewPlayerHandle = {
  pause: () => void;
  replay: () => Promise<void>;
};

type AudioPreviewPlayerProps = {
  isRevealed: boolean;
  onAudioError: () => void;
  onFirstPlay: () => Promise<void> | void;
  resetKey: string;
  track: NormalizedTrack;
};

function formatTime(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return "0:00";
  }

  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60)
    .toString()
    .padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export const AudioPreviewPlayer = forwardRef<AudioPreviewPlayerHandle, AudioPreviewPlayerProps>(
  ({ isRevealed, onAudioError, onFirstPlay, resetKey, track }, ref) => {
    const audioManager = useAudioManager();
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const playRequestRef = useRef(false);
    const [hasStarted, setHasStarted] = useState(false);
    const [imageFailed, setImageFailed] = useState(false);

    const audioId = resetKey;
    const isActive = audioManager.activeId === audioId;
    const duration = isActive ? audioManager.duration : track.duration || 30;
    const currentTime = isActive ? audioManager.currentTime : 0;
    const isPlaying = isActive && audioManager.status === "playing";
    const isLoading = isActive ? audioManager.status === "loading" : true;
    const hasError = isActive && audioManager.status === "error";
    const progress = useMemo(() => (duration ? Math.min(100, (currentTime / duration) * 100) : 0), [currentTime, duration]);
    const effectiveDuration = duration || track.duration || 30;

    useEffect(() => {
      const audio = audioRef.current;
      setHasStarted(false);
      setImageFailed(false);
      playRequestRef.current = false;
      audioManager.reset(audioId, track.duration || 30);

      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }, [audioId, track.duration]);

    useEffect(() => {
      return () => {
        audioRef.current?.pause();
      };
    }, []);

    const play = async () => {
      const audio = audioRef.current;
      if (!audio || playRequestRef.current || hasError) {
        return;
      }

      playRequestRef.current = true;
      try {
        if (!hasStarted) {
          setHasStarted(true);
          await onFirstPlay();
        }

        await audioManager.play(audioId, audio);
      } catch {
        if (audioManager.canRetry(audioId)) {
          onAudioError();
        }
      } finally {
        playRequestRef.current = false;
      }
    };

    const pause = () => {
      audioManager.pause(audioId);
    };

    const replay = async () => {
      const audio = audioRef.current;
      if (!audio || hasError) {
        return;
      }
      await audioManager.replay(audioId, audio);
    };

    useImperativeHandle(ref, () => ({ pause, replay }));

    const togglePlay = async () => {
      if (isPlaying) {
        pause();
        return;
      }

      await play();
    };

    const changeVolume = (value: number) => {
      audioManager.setVolume(value);
    };

    const seekToRatio = (ratio: number) => {
      const audio = audioRef.current;
      if (!audio || hasError) {
        return;
      }
      audioManager.seek(audioId, audio, Math.max(0, Math.min(1, ratio)) * effectiveDuration);
    };

    const handleAudioError = () => {
      audioManager.setPlaybackError(audioId);
      if (audioManager.canRetry(audioId)) {
        onAudioError();
      }
    };

    return (
      <section className="audio-player advanced-player liquid-player" aria-label="Lecteur extrait MeloClash">
        <audio
          onCanPlay={(event) => audioManager.setDuration(audioId, event.currentTarget.duration || track.duration || 30)}
          onDurationChange={(event) => audioManager.setDuration(audioId, event.currentTarget.duration || track.duration || 30)}
          onEnded={() => audioManager.markEnded(audioId)}
          onError={handleAudioError}
          onLoadedMetadata={(event) => audioManager.setDuration(audioId, event.currentTarget.duration || track.duration || 30)}
          onPause={() => audioManager.pause(audioId)}
          onTimeUpdate={(event) => audioManager.setTime(audioId, event.currentTarget.currentTime)}
          preload="metadata"
          ref={audioRef}
          src={track.previewUrl}
        />

        <div className="mystery-artwork" data-revealed={isRevealed}>
          {track.cover && !imageFailed ? (
            <img
              alt={isRevealed ? `Pochette de ${track.album}` : ""}
              decoding="async"
              loading="lazy"
              onError={() => setImageFailed(true)}
              src={track.cover}
            />
          ) : (
            <div className="cover-placeholder" aria-hidden="true">
              M
            </div>
          )}
          {!isRevealed ? (
            <div className="mystery-mask">
              <span>?</span>
              <strong>Mystery track</strong>
            </div>
          ) : null}
        </div>

        <div className="player-console">
          <div className="player-status">
            <span className="status-dot" data-playing={isPlaying} />
            <div>
              <strong>{isRevealed ? "Extrait révélé" : hasError ? "Preview indisponible" : isLoading ? "Chargement de la preview" : "Preview 30 secondes"}</strong>
              <p className="text-muted">
                {isRevealed ? `${track.source.toUpperCase()} · ${track.album}` : "Le titre et l'artiste restent masqués pendant la question."}
              </p>
            </div>
          </div>

          <div className="player-progress-row">
            <span>{formatTime(currentTime)}</span>
            <div
              aria-label="Progression audio"
              aria-valuemax={Math.round(effectiveDuration)}
              aria-valuemin={0}
              aria-valuenow={Math.round(currentTime)}
              className="audio-progress audio-progress-seek"
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                seekToRatio((event.clientX - rect.left) / rect.width);
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") {
                  event.preventDefault();
                  seekToRatio((currentTime - 5) / effectiveDuration);
                }
                if (event.key === "ArrowRight") {
                  event.preventDefault();
                  seekToRatio((currentTime + 5) / effectiveDuration);
                }
              }}
              role="slider"
              tabIndex={0}
            >
              <div style={{ transform: `scaleX(${progress / 100})` }} />
            </div>
            <span>{formatTime(effectiveDuration)}</span>
          </div>

          <div className="player-controls">
            <Button disabled={isLoading || hasError} onClick={togglePlay}>
              {isPlaying ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
              {isPlaying ? "Pause" : hasStarted ? "Reprendre" : "Écouter"}
            </Button>
            <Button disabled={isLoading || hasError} onClick={replay} variant="secondary">
              <RotateCcw aria-hidden="true" size={18} />
              Replay
            </Button>
            <Button
              aria-label={audioManager.isMuted ? "Activer le son" : "Couper le son"}
              onClick={() => {
                if (audioManager.isMuted) {
                  audioManager.unmute();
                } else {
                  audioManager.mute();
                }
              }}
              variant="secondary"
            >
              {audioManager.isMuted || audioManager.volume === 0 ? (
                <VolumeX aria-hidden="true" size={18} />
              ) : audioManager.volume < 0.5 ? (
                <Volume1 aria-hidden="true" size={18} />
              ) : (
                <Volume2 aria-hidden="true" size={18} />
              )}
              {audioManager.isMuted ? "Muet" : "Son"}
            </Button>
          </div>

          <label className="volume-control">
            <span>Volume</span>
            <input
              aria-label="Régler le volume"
              max="1"
              min="0"
              onChange={(event) => changeVolume(Number.parseFloat(event.target.value))}
              step="0.01"
              type="range"
              value={audioManager.isMuted ? 0 : audioManager.volume}
            />
            <strong>{Math.round((audioManager.isMuted ? 0 : audioManager.volume) * 100)}%</strong>
          </label>
        </div>
      </section>
    );
  }
);

AudioPreviewPlayer.displayName = "AudioPreviewPlayer";
