"use client";

import Link from "next/link";
import { CircleStop } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { difficultyOptions } from "@/data/site";
import type { GameDifficulty, GameMode } from "@/types/music";
import { getModeName, type ModeRules } from "@/features/game/gameRules";

export function GameProgressHeader({
  currentIndex,
  difficulty,
  mode,
  modeLabel,
  onExit,
  rules
}: {
  currentIndex: number;
  difficulty: GameDifficulty;
  mode: GameMode;
  modeLabel: string;
  onExit: () => void;
  rules: ModeRules;
}) {
  return (
    <header className="game-header">
      <div>
        <div className="page-kicker">
          <Badge tone="blue">{getModeName(mode)}</Badge>
          <Badge>{modeLabel}</Badge>
          <Badge tone="mint">{difficultyOptions.find((option) => option.value === difficulty)?.label}</Badge>
        </div>
        <h1>Question {currentIndex + 1}</h1>
        <p className="game-rule-copy">{rules.summary}</p>
      </div>
      <div className="cluster">
        <Link className="btn btn-secondary compact-only" href="/fr/resultats">
          Scores
        </Link>
        <Button onClick={onExit} variant="danger">
          <CircleStop aria-hidden="true" size={18} />
          Abandonner
        </Button>
      </div>
    </header>
  );
}
