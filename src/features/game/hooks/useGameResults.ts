"use client";

import { useCallback } from "react";
import type { GameDifficulty, GameMode, GameResult } from "@/types/music";
import type { GameStats } from "@/features/game/types";
import { difficultyMultiplier, getModeRules } from "@/features/game/gameRules";
import { formatShareText, readProfile, saveResult } from "@/utils/gameStorage";

export function useGameResults() {
  const buildAndSaveResult = useCallback(
    ({
      difficulty,
      mode,
      modeLabel,
      questionSeconds,
      stats,
      total
    }: {
      difficulty: GameDifficulty;
      mode: GameMode;
      modeLabel: string;
      questionSeconds: number;
      stats: GameStats;
      total: number;
    }) => {
      const perfectBonus = stats.mistakes.length === 0 && stats.rounds.length ? Math.round(1200 * difficultyMultiplier[difficulty]) : 0;
      const resultTotal = stats.rounds.length || total;
      const result: GameResult = {
        accuracy: resultTotal ? Math.round((stats.correct / resultTotal) * 100) : 0,
        averageTime: stats.times.length ? stats.times.reduce((sum, time) => sum + time, 0) / stats.times.length : questionSeconds,
        correct: stats.correct,
        date: new Date().toISOString(),
        difficulty,
        id: crypto.randomUUID(),
        label: modeLabel,
        livesLeft: stats.livesLeft,
        maxCombo: stats.maxCombo,
        mistakes: stats.mistakes,
        mode,
        modeSummary: getModeRules(mode).summary,
        perfectBonus,
        playerName: readProfile().name ?? "Joueur",
        rounds: stats.rounds,
        score: stats.score + perfectBonus,
        total: resultTotal
      };

      saveResult(result);
      return result;
    },
    []
  );

  const shareGameResult = useCallback(async (result: GameResult) => {
    const text = formatShareText(result);
    if (navigator.share) {
      await navigator.share({ text, title: "Mon score MeloClash" });
      return "Partage ouvert";
    }
    await navigator.clipboard.writeText(text);
    return "Resultat copie";
  }, []);

  return {
    buildAndSaveResult,
    shareGameResult
  };
}
