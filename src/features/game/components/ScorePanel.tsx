"use client";

import { Flame, HeartPulse, Timer, Trophy } from "lucide-react";
import type { GameMode } from "@/types/music";
import type { GameStats } from "@/features/game/types";
import type { ModeRules } from "@/features/game/gameRules";

export function ScorePanel({
  globalTimeLeft,
  mode,
  rules,
  stats,
  timeLeft
}: {
  globalTimeLeft: number | null;
  mode: GameMode;
  rules: ModeRules;
  stats: GameStats;
  timeLeft: number;
}) {
  return (
    <div className="game-dashboard score-panel" aria-label="Score et statut de la partie">
      <div className="game-metric">
        <span>Score</span>
        <strong>{stats.score}</strong>
        {stats.lastPoints !== null ? <em>{stats.lastPoints > 0 ? `+${stats.lastPoints}` : stats.lastPoints}</em> : null}
      </div>
      <div className="game-metric" data-combo={stats.combo > 1}>
        <span>Combo</span>
        <strong>x{stats.combo}</strong>
        <small>
          <Flame aria-hidden="true" size={14} />
          max x{stats.maxCombo}
        </small>
      </div>
      <div className="game-metric">
        <span>{mode === "chrono" ? "Global" : "Timer"}</span>
        <strong>{globalTimeLeft !== null ? `${globalTimeLeft}s` : `${timeLeft}s`}</strong>
        <small>
          <Timer aria-hidden="true" size={14} />
          round {timeLeft}s
        </small>
      </div>
      <div className="game-metric">
        <span>{mode === "survival" || mode === "perfect" ? "Vies" : "Règle"}</span>
        <strong>{mode === "survival" || mode === "perfect" ? stats.livesLeft : rules.questionCount}</strong>
        <small>
          {mode === "survival" || mode === "perfect" ? <HeartPulse aria-hidden="true" size={14} /> : <Trophy aria-hidden="true" size={14} />}
          {mode === "survival" || mode === "perfect" ? "restantes" : "questions"}
        </small>
      </div>
    </div>
  );
}
