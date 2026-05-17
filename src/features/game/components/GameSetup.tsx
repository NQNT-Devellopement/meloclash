"use client";

import Link from "next/link";
import { Crown, Gamepad2, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { GameCard } from "@/components/GameCard";
import { difficultyOptions } from "@/data/site";
import type { GameDifficulty } from "@/types/music";

export function GameSetup({
  difficulty,
  onDifficultyChange,
  setupCards
}: {
  difficulty: GameDifficulty;
  onDifficultyChange: (difficulty: GameDifficulty) => void;
  setupCards: { body: string; href: string; title: string }[];
}) {
  return (
    <div className="container page-shell mode-page">
      <section className="mode-tabs" aria-label="Sections jeu">
        <Link className="mode-tab is-active" href="/fr/jeu?mode=quick">
          <Gamepad2 aria-hidden="true" size={20} />
          Modes
        </Link>
        <Link className="mode-tab" href="/fr/classement">
          <Trophy aria-hidden="true" size={20} />
          Classement
        </Link>
      </section>

      <section className="mode-center">
        <Badge tone="rose">Bienvenue</Badge>
        <div className="stack">
          <h1 className="mode-title">Choisissez votre mode de jeu</h1>
          <p className="text-muted">Chaque partie est unique, générée avec des previews légales.</p>
        </div>
      </section>

      <Card className="premium-strip">
        <span className="premium-crown" aria-hidden="true">
          <Crown size={18} />
        </span>
        <div>
          <strong>Passer Premium</strong>
          <p>Salle boostée, salons privés et stats avancées quand le backend sera prêt.</p>
        </div>
        <Link className="btn btn-secondary" href="/fr/premium">
          Voir
        </Link>
      </Card>

      <Card className="difficulty-panel mode-difficulty">
        <div>
          <p className="eyebrow">Difficulté</p>
          <h2>Réglez le niveau.</h2>
        </div>
        <div className="difficulty-grid" role="radiogroup" aria-label="Difficulté de la partie">
          {difficultyOptions.map((option) => (
            <button
              aria-checked={difficulty === option.value}
              className="difficulty-option"
              data-active={difficulty === option.value}
              key={option.value}
              onClick={() => onDifficultyChange(option.value)}
              role="radio"
              type="button"
            >
              <strong>{option.label}</strong>
              <span>{option.description}</span>
              <em>x{option.multiplier}</em>
            </button>
          ))}
        </div>
      </Card>

      <section className="mode-card-grid">
        {setupCards.map((card) => (
          <GameCard body={card.body} href={`${card.href}&difficulty=${difficulty}`} key={card.href} title={card.title} />
        ))}
      </section>
    </div>
  );
}
