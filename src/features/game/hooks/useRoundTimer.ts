"use client";

import { useCallback, useEffect, useState } from "react";

type ExpiredReason = "round" | "global";

type UseRoundTimerOptions = {
  globalSeconds?: number;
  questionSeconds: number;
  roundKey: string;
  sessionKey: string;
};

export function useRoundTimer({ globalSeconds, questionSeconds, roundKey, sessionKey }: UseRoundTimerOptions) {
  const [timeLeft, setTimeLeft] = useState(questionSeconds);
  const [globalTimeLeft, setGlobalTimeLeft] = useState<number | null>(globalSeconds ?? null);
  const [timerActive, setTimerActive] = useState(false);
  const [questionStartedAt, setQuestionStartedAt] = useState<number | null>(null);
  const [expiredReason, setExpiredReason] = useState<ExpiredReason | null>(null);

  useEffect(() => {
    setTimeLeft(questionSeconds);
    setTimerActive(false);
    setQuestionStartedAt(null);
    setExpiredReason(null);
  }, [questionSeconds, roundKey]);

  useEffect(() => {
    setGlobalTimeLeft(globalSeconds ?? null);
  }, [globalSeconds, sessionKey]);

  useEffect(() => {
    if (!timerActive || expiredReason) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((value) => {
        if (value <= 1) {
          setExpiredReason("round");
          return 0;
        }
        return value - 1;
      });

      setGlobalTimeLeft((value) => {
        if (value === null) {
          return value;
        }
        if (value <= 1) {
          setExpiredReason("global");
          return 0;
        }
        return value - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiredReason, timerActive]);

  const startTimer = useCallback(() => {
    setQuestionStartedAt((current) => current ?? Date.now());
    setTimerActive(true);
  }, []);

  const stopTimer = useCallback(() => {
    setTimerActive(false);
  }, []);

  const clearExpiration = useCallback(() => {
    setExpiredReason(null);
  }, []);

  return {
    clearExpiration,
    expiredReason,
    globalTimeLeft,
    questionStartedAt,
    startTimer,
    stopTimer,
    timeLeft,
    timerActive
  };
}
