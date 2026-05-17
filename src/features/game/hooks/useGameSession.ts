"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { AudioPreviewPlayerHandle } from "@/components/AudioPreviewPlayer";
import { difficultyOptions } from "@/data/site";
import type { GameDifficulty, GameMode, GameResult } from "@/types/music";
import type { GamePhase, GameQuestion, GameStats, StartConfig } from "@/features/game/types";
import { TIMEOUT_ANSWER } from "@/features/game/types";
import { createInitialStats, getModeName, getModeRules, getQuestionSeconds } from "@/features/game/gameRules";
import { useGameResults } from "@/features/game/hooks/useGameResults";
import { useRoundTimer } from "@/features/game/hooks/useRoundTimer";
import { useScoring } from "@/features/game/hooks/useScoring";
import { useTrackChoices } from "@/features/game/hooks/useTrackChoices";

export function useGameSession() {
  const searchParams = useSearchParams();
  const playerRef = useRef<AudioPreviewPlayerHandle | null>(null);
  const autoStartedKeyRef = useRef<string | null>(null);
  const finishTimeoutRef = useRef<number | null>(null);
  const loadAbortRef = useRef<AbortController | null>(null);
  const loadTimeoutRef = useRef<number | null>(null);
  const countdownTimeoutRef = useRef<number | null>(null);
  const countdownResolveRef = useRef<(() => void) | null>(null);
  const countdownRunRef = useRef(0);
  const autoNextTimeoutRef = useRef<number | null>(null);
  const startSequenceRef = useRef(0);
  const introCountdownPlayedRef = useRef(false);

  const [phase, setPhase] = useState<GamePhase>("setup");
  const [modeLabel, setModeLabel] = useState("Mode rapide");
  const [mode, setMode] = useState<GameMode>("quick");
  const [difficulty, setDifficulty] = useState<GameDifficulty>("medium");
  const [lastStartConfig, setLastStartConfig] = useState<StartConfig>({ mode: "quick" });
  const [questions, setQuestions] = useState<GameQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stats, setStats] = useState<GameStats>(() => createInitialStats("quick"));
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [audioError, setAudioError] = useState("");
  const [result, setResult] = useState<GameResult | null>(null);
  const [fallbackLoading, setFallbackLoading] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [roundCountdown, setRoundCountdown] = useState<number | null>(null);
  const [shareStatus, setShareStatus] = useState("");
  const [sessionKey, setSessionKey] = useState("initial");

  const modeRules = getModeRules(mode);
  const currentQuestion = questions[currentIndex];
  const questionSeconds = getQuestionSeconds(mode);
  const isAnswered = selectedAnswer !== null;
  const wasCorrect = currentQuestion ? selectedAnswer === currentQuestion.correct : false;
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;
  const shouldEndAfterReveal = currentIndex >= questions.length - 1 || (isAnswered && !wasCorrect && (mode === "perfect" || (mode === "survival" && stats.livesLeft <= 0)));
  const roundKey = `${sessionKey}:${currentIndex}:${currentQuestion?.track.id ?? "empty"}`;

  const timer = useRoundTimer({
    globalSeconds: modeRules.globalSeconds,
    questionSeconds,
    roundKey,
    sessionKey
  });
  const scoreRound = useScoring({ difficulty, mode });
  const { buildAndSaveResult, shareGameResult } = useGameResults();
  const { loadFallbackPreview, loadTrackChoices } = useTrackChoices();

  const clearLoadTimeout = useCallback(() => {
    if (loadTimeoutRef.current) {
      window.clearTimeout(loadTimeoutRef.current);
      loadTimeoutRef.current = null;
    }
  }, []);

  const clearRoundCountdown = useCallback(() => {
    countdownRunRef.current += 1;
    if (countdownTimeoutRef.current) {
      window.clearTimeout(countdownTimeoutRef.current);
      countdownTimeoutRef.current = null;
    }
    if (countdownResolveRef.current) {
      countdownResolveRef.current();
      countdownResolveRef.current = null;
    }
    setRoundCountdown(null);
  }, []);

  const clearAutoNext = useCallback(() => {
    if (autoNextTimeoutRef.current) {
      window.clearTimeout(autoNextTimeoutRef.current);
      autoNextTimeoutRef.current = null;
    }
  }, []);

  const finishGame = useCallback(
    (nextStats: GameStats) => {
      if (finishTimeoutRef.current) {
        window.clearTimeout(finishTimeoutRef.current);
      }

      playerRef.current?.pause();
      const nextResult = buildAndSaveResult({
        difficulty,
        mode,
        modeLabel,
        questionSeconds,
        stats: nextStats,
        total: questions.length
      });
      setResult(nextResult);
      setPhase("finished");
    },
    [buildAndSaveResult, difficulty, mode, modeLabel, questionSeconds, questions.length]
  );

  const startGame = useCallback(
    async (config: StartConfig = { mode: "quick" }) => {
      loadAbortRef.current?.abort();
      clearLoadTimeout();
      clearRoundCountdown();
      clearAutoNext();
      introCountdownPlayedRef.current = false;

      const controller = new AbortController();
      loadAbortRef.current = controller;
      const startId = startSequenceRef.current + 1;
      startSequenceRef.current = startId;
      const activeDifficulty = config.difficulty ?? difficulty;
      const requestedMode = config.mode ?? "quick";
      let didTimeout = false;

      setIsStarting(true);
      setPhase("loading");
      setError("");
      setAudioError("");
      setSelectedAnswer(null);
      setCurrentIndex(0);
      setStats(createInitialStats(requestedMode));
      setResult(null);
      setShareStatus("");
      playerRef.current?.pause();

      loadTimeoutRef.current = window.setTimeout(() => {
        if (startSequenceRef.current !== startId || controller.signal.aborted) {
          return;
        }

        didTimeout = true;
        controller.abort();
        setError("La préparation a pris trop de temps. Réessayez ou choisissez un autre artiste.");
        setPhase("error");
        setIsStarting(false);
      }, 15000);

      try {
        const loaded = await loadTrackChoices({ config, difficulty: activeDifficulty, signal: controller.signal });
        if (startSequenceRef.current !== startId || controller.signal.aborted) {
          return;
        }

        if (loaded.questions.length < 4) {
          throw new Error("Pas assez de previews audio exploitables pour creer une partie stable.");
        }

        setMode(loaded.mode);
        setDifficulty(activeDifficulty);
        setModeLabel(loaded.modeLabel);
        setQuestions(loaded.questions);
        setLastStartConfig({ ...config, mode: loaded.mode });
        setStats(createInitialStats(loaded.mode));
        setSessionKey(crypto.randomUUID());
        setPhase("playing");
      } catch (startError) {
        if (startSequenceRef.current !== startId) {
          return;
        }

        if (controller.signal.aborted) {
          setError(
            didTimeout
              ? "La préparation a pris trop de temps. Réessayez ou choisissez un autre artiste."
              : "La préparation a été interrompue. Relancez la partie."
          );
          setPhase("error");
          return;
        }
        setError(startError instanceof Error ? startError.message : "Impossible de lancer la partie.");
        setPhase("error");
      } finally {
        if (startSequenceRef.current === startId) {
          clearLoadTimeout();
          setIsStarting(false);
        }

        if (loadAbortRef.current === controller) {
          loadAbortRef.current = null;
        }
      }
    },
    [clearAutoNext, clearLoadTimeout, clearRoundCountdown, difficulty, loadTrackChoices]
  );

  const handleAnswer = useCallback(
    (answer: string) => {
      if (!currentQuestion || selectedAnswer) {
        return;
      }

      clearRoundCountdown();
      const scored = scoreRound({
        answer,
        currentIndex,
        question: currentQuestion,
        questionSeconds,
        questionStartedAt: timer.questionStartedAt,
        stats
      });

      setStats(scored.nextStats);
      setSelectedAnswer(answer);
      timer.stopTimer();

      if (scored.shouldEndAfterMistake) {
        finishTimeoutRef.current = window.setTimeout(() => finishGame(scored.nextStats), 4200);
      }
    },
    [clearRoundCountdown, currentIndex, currentQuestion, finishGame, questionSeconds, scoreRound, selectedAnswer, stats, timer]
  );

  useEffect(() => {
    if (!timer.expiredReason || selectedAnswer) {
      return;
    }
    timer.clearExpiration();
    handleAnswer(TIMEOUT_ANSWER);
  }, [handleAnswer, selectedAnswer, timer]);

  const goNext = useCallback(() => {
    clearAutoNext();
    clearRoundCountdown();
    if (shouldEndAfterReveal) {
      finishGame(stats);
      return;
    }

    setCurrentIndex((value) => value + 1);
    setSelectedAnswer(null);
    setAudioError("");
    setFallbackLoading(false);
  }, [clearAutoNext, clearRoundCountdown, finishGame, shouldEndAfterReveal, stats]);

  const handleAudioError = useCallback(async () => {
    if (!currentQuestion || fallbackLoading) {
      return;
    }

    const controller = new AbortController();
    setFallbackLoading(true);
    setAudioError("La preview ne charge pas. MeloClash cherche une source de secours.");

    try {
      const replacement = await loadFallbackPreview(currentQuestion.track, controller.signal);
      if (!replacement) {
        setAudioError("Aucun autre extrait legal n'est disponible pour ce titre.");
        return;
      }

      setQuestions((items) =>
        items.map((question, index) =>
          index === currentIndex
            ? {
                ...question,
                track: {
                  ...question.track,
                  previewUrl: replacement.previewUrl,
                  source: replacement.source
                }
              }
            : question
        )
      );
      setAudioError("");
    } catch {
      setAudioError("Le fallback audio est indisponible. Vous pouvez repondre ou passer a la question suivante.");
    } finally {
      setFallbackLoading(false);
    }
  }, [currentIndex, currentQuestion, fallbackLoading, loadFallbackPreview]);

  const waitCountdownStep = useCallback(
    () =>
      new Promise<void>((resolve) => {
        countdownResolveRef.current = resolve;
        countdownTimeoutRef.current = window.setTimeout(() => {
          countdownTimeoutRef.current = null;
          countdownResolveRef.current = null;
          resolve();
        }, 760);
      }),
    []
  );

  const onFirstPlay = useCallback(async () => {
    if (timer.timerActive || selectedAnswer || roundCountdown !== null) {
      return;
    }

    if (introCountdownPlayedRef.current) {
      timer.startTimer();
      return;
    }

    introCountdownPlayedRef.current = true;
    const runId = countdownRunRef.current + 1;
    countdownRunRef.current = runId;

    for (const count of [3, 2, 1]) {
      if (countdownRunRef.current !== runId) {
        return;
      }

      setRoundCountdown(count);
      playCountdownSound(count);
      await waitCountdownStep();
    }

    if (countdownRunRef.current !== runId) {
      return;
    }

    countdownTimeoutRef.current = null;
    countdownResolveRef.current = null;
    setRoundCountdown(null);
    timer.startTimer();
  }, [roundCountdown, selectedAnswer, timer, waitCountdownStep]);

  useEffect(() => {
    if (!isAnswered || !wasCorrect) {
      clearAutoNext();
      return;
    }

    clearAutoNext();
    autoNextTimeoutRef.current = window.setTimeout(() => {
      autoNextTimeoutRef.current = null;
      goNext();
    }, shouldEndAfterReveal ? 2900 : 2400);

    return clearAutoNext;
  }, [clearAutoNext, goNext, isAnswered, shouldEndAfterReveal, wasCorrect]);

  const shareResult = useCallback(async () => {
    if (!result) {
      return;
    }

    try {
      setShareStatus(await shareGameResult(result));
    } catch {
      setShareStatus("Partage annule");
    }
  }, [result, shareGameResult]);

  const exitToSetup = useCallback(() => {
    clearAutoNext();
    clearRoundCountdown();
    playerRef.current?.pause();
    timer.stopTimer();
    setPhase("setup");
  }, [clearAutoNext, clearRoundCountdown, timer]);

  useEffect(() => {
    return () => {
      autoStartedKeyRef.current = null;
      if (finishTimeoutRef.current) {
        window.clearTimeout(finishTimeoutRef.current);
      }
      clearAutoNext();
      clearRoundCountdown();
      clearLoadTimeout();
      loadAbortRef.current?.abort();
      playerRef.current?.pause();
    };
  }, [clearAutoNext, clearLoadTimeout, clearRoundCountdown]);

  useEffect(() => {
    const artist = searchParams.get("artist") ?? undefined;
    const genre = searchParams.get("genre") ?? undefined;
    const decade = searchParams.get("decade") ?? undefined;
    const requestedMode = searchParams.get("mode") as GameMode | null;
    const difficultyParam = searchParams.get("difficulty") as GameDifficulty | null;
    const requestedDifficulty = difficultyParam && difficultyOptions.some((option) => option.value === difficultyParam) ? difficultyParam : null;
    const autoStartKey = searchParams.toString();

    if (!artist && !genre && !decade && !requestedMode) {
      autoStartedKeyRef.current = null;
      return;
    }

    if (autoStartedKeyRef.current === autoStartKey) {
      return;
    }

    autoStartedKeyRef.current = autoStartKey;
    void startGame({ artist, decade, difficulty: requestedDifficulty ?? undefined, genre, mode: requestedMode ?? "quick" });
  }, [searchParams, startGame]);

  const setupCards = useMemo(
    () => [
      {
        body: "10 questions classiques, score équilibré, bonnes réponses et erreurs en fin de partie.",
        href: "/fr/jeu?mode=quick",
        title: "Partie rapide"
      },
      {
        body: "3 vies seulement. Chaque erreur retire une vie et la serie devient votre vraie ressource.",
        href: "/fr/jeu?mode=survival",
        title: "Mode survie"
      },
      {
        body: "Temps global limite, questions plus courtes et bonus vitesse renforce.",
        href: "/fr/jeu?mode=chrono",
        title: "Mode chrono"
      },
      {
        body: "Années 80, 90, 2000 ou 2010 via recherche API.",
        href: "/fr/jeu?decade=2010s",
        title: "Décennies"
      }
    ],
    []
  );

  return {
    audioError,
    currentIndex,
    currentQuestion,
    difficulty,
    error,
    fallbackLoading,
    goNext,
    handleAnswer,
    handleAudioError,
    isAnswered,
    isStarting,
    lastStartConfig,
    mode,
    modeLabel,
    modeRules,
    onFirstPlay,
    phase,
    playerRef,
    progress,
    questions,
    result,
    roundCountdown,
    selectedAnswer,
    setDifficulty,
    exitToSetup,
    setPhase,
    setupCards,
    shareResult,
    shareStatus,
    shouldEndAfterReveal,
    startGame,
    stats,
    timer,
    wasCorrect
  };
}

function playCountdownSound(count: number) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    const AudioContextClass = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) {
      return;
    }

    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(count === 1 ? 720 : 520, now);
    oscillator.frequency.exponentialRampToValueAtTime(count === 1 ? 920 : 610, now + 0.12);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.2);
    window.setTimeout(() => void context.close().catch(() => undefined), 260);
  } catch {
    // Audio feedback is a polish layer; the game flow must not depend on it.
  }
}
