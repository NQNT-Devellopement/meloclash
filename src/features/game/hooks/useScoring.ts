"use client";

import { useCallback } from "react";
import type { GameDifficulty, GameMode, PlayedRound } from "@/types/music";
import type { GameQuestion, GameStats } from "@/features/game/types";
import { TIMEOUT_ANSWER } from "@/features/game/types";
import { difficultyMultiplier, getModeRules, modeMultiplier } from "@/features/game/gameRules";

type ScoreRoundInput = {
  answer: string;
  currentIndex: number;
  question: GameQuestion;
  questionSeconds: number;
  questionStartedAt: number | null;
  stats: GameStats;
};

export function useScoring({ difficulty, mode }: { difficulty: GameDifficulty; mode: GameMode }) {
  return useCallback(
    ({ answer, currentIndex, question, questionSeconds, questionStartedAt, stats }: ScoreRoundInput) => {
      const elapsed = questionStartedAt ? Math.min(questionSeconds, (Date.now() - questionStartedAt) / 1000) : questionSeconds;
      const isCorrect = answer === question.correct;
      const nextCombo = isCorrect ? stats.combo + 1 : 0;
      const rules = getModeRules(mode);
      const baseScore = isCorrect ? 700 : mode === "training" ? 0 : -160;
      const speedFactor = mode === "chrono" ? 34 : 24;
      const speedBonus = isCorrect ? Math.max(0, Math.round((questionSeconds - elapsed) * speedFactor)) : 0;
      const comboBonus = isCorrect ? Math.min(nextCombo, 8) * (mode === "survival" ? 115 : 95) : 0;
      const rawPoints = (baseScore + speedBonus + comboBonus) * difficultyMultiplier[difficulty] * modeMultiplier[mode];
      const points = Math.round(rawPoints);
      const livesPenalty = isCorrect ? 0 : mode === "survival" || mode === "perfect" ? 1 : 0;
      const selectedAnswer = answer === TIMEOUT_ANSWER ? "Temps ecoule" : answer;
      const nextLives = Math.max(0, stats.livesLeft - livesPenalty);
      const breakdown = {
        base: baseScore,
        comboBonus,
        difficultyMultiplier: difficultyMultiplier[difficulty],
        modeMultiplier: modeMultiplier[mode],
        speedBonus,
        total: points
      };
      const round: PlayedRound = {
        breakdown,
        correctAnswer: question.correct,
        elapsedTime: elapsed,
        isCorrect,
        points,
        question: currentIndex + 1,
        selectedAnswer,
        track: question.track
      };

      const nextStats: GameStats = {
        combo: nextCombo,
        correct: isCorrect ? stats.correct + 1 : stats.correct,
        lastBreakdown: breakdown,
        lastPoints: points,
        livesLeft: nextLives,
        maxCombo: Math.max(stats.maxCombo, nextCombo),
        mistakes: isCorrect
          ? stats.mistakes
          : [
              ...stats.mistakes,
              {
                expected: question.correct,
                question: currentIndex + 1,
                selected: selectedAnswer,
                track: question.track
              }
            ],
        rounds: [...stats.rounds, round],
        score: Math.max(0, stats.score + points),
        times: [...stats.times, elapsed]
      };

      return {
        isCorrect,
        nextStats,
        shouldEndAfterMistake: !isCorrect && (mode === "perfect" || (mode === "survival" && nextLives <= 0)),
        summary: rules.scoreHint
      };
    },
    [difficulty, mode]
  );
}
