"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { GameResult } from "@/types/music";
import type { GameStats, StartConfig } from "@/features/game/types";
import { formatShareText } from "@/utils/gameStorage";

export function GameFinished({
  isStarting,
  lastStartConfig,
  onReplay,
  onShare,
  result,
  shareStatus,
  stats
}: {
  isStarting: boolean;
  lastStartConfig: StartConfig;
  onReplay: (config: StartConfig) => void;
  onShare: () => void;
  result: GameResult;
  shareStatus: string;
  stats: GameStats;
}) {
  return (
    <div className="container page-shell app-page">
      <section className="results-grid">
        <Card className="game-card result-hero-card">
          <Badge tone={result.mistakes.length ? "blue" : "mint"}>{result.mistakes.length ? "Partie terminée" : "Perfect bonus"}</Badge>
          <h1 className="page-title">Score {result.score}</h1>
          <p className="lede">{formatShareText(result)}</p>
          <div className="score-explain">
            <strong>{result.modeSummary}</strong>
            <span>Score calculé avec rapidité, combo, difficulté et règle du mode.</span>
          </div>
          <div className="stat-strip">
            <div className="stat">
              <strong>
                {result.correct}/{result.total}
              </strong>
              <span>bonnes réponses</span>
            </div>
            <div className="stat">
              <strong>{result.accuracy ?? Math.round((result.correct / Math.max(result.total, 1)) * 100)}%</strong>
              <span>précision</span>
            </div>
            <div className="stat">
              <strong>x{result.maxCombo ?? stats.maxCombo}</strong>
              <span>combo max</span>
            </div>
          </div>
          <div className="cluster">
            <Button disabled={isStarting} onClick={() => onReplay(lastStartConfig)}>
              <Play aria-hidden="true" size={18} />
              Rejouer
            </Button>
            <Link className="btn btn-secondary" href="/fr/artistes">
              Changer mode
            </Link>
            <Button onClick={onShare} variant="secondary">
              Partager
            </Button>
            <Link className="btn btn-secondary" href="/fr/resultats">
              Détails
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
          {shareStatus ? <Badge tone="mint">{shareStatus}</Badge> : null}
        </Card>

        <Card className="stack">
          <h2>Résumé de performance</h2>
          <div className="leaderboard-list">
            {(result.rounds ?? []).slice(0, 6).map((round) => (
              <div className="round-row" key={`${round.question}-${round.track.id}`}>
                <span className="rank">Q{round.question}</span>
                <div>
                  <strong>{round.track.title}</strong>
                  <p className="text-muted">
                    {round.isCorrect ? "Correct" : `Votre réponse : ${round.selectedAnswer}`} · {round.elapsedTime.toFixed(1)}s
                  </p>
                </div>
                <Badge tone={round.isCorrect ? "mint" : "rose"}>{round.points > 0 ? `+${round.points}` : round.points}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  );
}
