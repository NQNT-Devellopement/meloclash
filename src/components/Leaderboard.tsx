"use client";

import Link from "next/link";
import { Play, Trophy } from "lucide-react";
import type { GameResult } from "@/types/music";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function Leaderboard({ results, title = "Classement" }: { results: GameResult[]; title?: string }) {
  if (!results.length) {
    return (
      <Card className="leaderboard-card leaderboard-empty">
        <div className="empty-state-icon" aria-hidden="true">
          <Trophy size={26} />
        </div>
        <div className="stack">
          <div>
            <p className="eyebrow">Scores locaux</p>
            <h2>{title}</h2>
          </div>
          <p className="text-muted">
            Aucun score n'est encore enregistré dans ce navigateur. Terminez une partie pour remplir le classement avec
            votre pseudo, votre mode, votre précision et votre combo max.
          </p>
        </div>
        <div className="leaderboard-preview" aria-label="Aperçu du classement">
          {["Votre score", "Combo max", "Précision"].map((label, index) => (
            <span key={label}>
              <strong>#{index + 1}</strong>
              {label}
            </span>
          ))}
        </div>
        <Link className="btn btn-primary" href="/fr/jeu?mode=quick">
          <Play aria-hidden="true" size={18} />
          Créer mon premier score
        </Link>
      </Card>
    );
  }

  return (
    <Card className="leaderboard-card">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Scores locaux</p>
          <h2>{title}</h2>
        </div>
        <Badge tone="mint">{results.length} parties</Badge>
      </div>
      <div className="leaderboard-list">
        {results
          .slice()
          .sort((a, b) => b.score - a.score)
          .slice(0, 10)
          .map((result, index) => (
            <div className="leaderboard-row" key={result.id}>
              <span className="rank">#{index + 1}</span>
              <div>
                <strong>{result.playerName ?? "Joueur"} · {result.label}</strong>
                <p className="text-muted">
                  {result.mode} {result.difficulty ? `· ${result.difficulty}` : ""} · {result.correct}/{result.total} ·{" "}
                  {result.averageTime.toFixed(1)}s · {new Date(result.date).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <Badge tone={index === 0 ? "rose" : "blue"}>{result.score} pts</Badge>
            </div>
          ))}
      </div>
    </Card>
  );
}
