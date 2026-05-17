"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Leaderboard } from "@/components/Leaderboard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameMode, GameResult } from "@/types/music";
import { readLeaderboard } from "@/utils/gameStorage";

type Scope = "global" | GameMode;

export function LeaderboardPage() {
  const [scope, setScope] = useState<Scope>("global");
  const [results, setResults] = useState<GameResult[]>([]);

  useEffect(() => {
    setResults(readLeaderboard());
  }, []);

  const filtered = useMemo(
    () => (scope === "global" ? results : results.filter((result) => result.mode === scope)),
    [results, scope]
  );

  return (
    <div className="container page-shell">
      <section className="section">
        <div className="stack">
          <Badge tone="rose">Classement</Badge>
          <h1 className="page-title">Montez dans le ranking.</h1>
          <p className="lede">
            Classement global, par artiste et par genre, basé sur les parties terminées dans ce navigateur. Les données
            serveur pourront prendre le relais quand le backend de scores sera branché.
          </p>
        </div>
        <div className="cluster">
          <Badge tone="mint">{results.length} parties locales</Badge>
          <Link className="btn btn-primary" href="/fr/jeu?mode=quick">
            Jouer pour scorer
          </Link>
        </div>
        <div className="tabs" role="tablist" aria-label="Filtres classement">
          {[
            ["global", "Global"],
            ["artist", "Par artiste"],
            ["genre", "Par genre"],
            ["quick", "Mode rapide"]
          ].map(([value, label]) => (
            <button
              aria-selected={scope === value}
              className="tab"
              key={value}
              onClick={() => setScope(value as Scope)}
              role="tab"
              type="button"
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="results-grid">
        <Leaderboard results={filtered} title={scope === "global" ? "Classement global" : "Classement filtre"} />
        <Card className="game-card">
          <h2>Badges visuels</h2>
          <div className="cluster">
            <Badge tone="mint">Top 1</Badge>
            <Badge tone="blue">Combo</Badge>
            <Badge tone="rose">Rapide</Badge>
          </div>
          <p className="text-muted">
            Cette page est prête à recevoir un backend de scores plus tard. Sans API serveur, elle reste utile avec les
            scores locaux sauvegardés après les parties.
          </p>
          <Button disabled variant="secondary">
            Synchronisation globale bientôt disponible
          </Button>
        </Card>
      </section>
    </div>
  );
}
