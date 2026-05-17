"use client";

import Link from "next/link";
import { Clock3, Home, ListChecks, RefreshCw, Share2, SlidersHorizontal, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Leaderboard } from "@/components/Leaderboard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import type { GameResult, PlayedRound } from "@/types/music";
import { formatShareText, readDiscoveredTracks, readLastResult, readLeaderboard } from "@/utils/gameStorage";

function performanceLabel(result: GameResult) {
  const accuracy = result.accuracy ?? Math.round((result.correct / Math.max(result.total, 1)) * 100);
  if (accuracy === 100) {
    return "Sans faute";
  }
  if (accuracy >= 80) {
    return "Solide";
  }
  if (accuracy >= 60) {
    return "Prometteur";
  }
  return "À retravailler";
}

function RoundItem({ round }: { round: PlayedRound }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="result-round">
      <div className="result-cover">
        {round.track.cover && !imageFailed ? (
          <img alt={`Pochette de ${round.track.album}`} decoding="async" loading="lazy" onError={() => setImageFailed(true)} src={round.track.cover} />
        ) : (
          <div className="cover-placeholder" aria-hidden="true">
            {round.track.title.slice(0, 1)}
          </div>
        )}
      </div>
      <div>
        <strong>{round.track.title}</strong>
        <p className="text-muted">
          {round.track.artist} · {round.track.album}
        </p>
        <p className="answer-note">
          Bonne réponse : {round.correctAnswer}
          {!round.isCorrect ? ` · Votre réponse : ${round.selectedAnswer}` : ""}
        </p>
      </div>
      <div className="round-meta">
        <Badge tone={round.isCorrect ? "mint" : "rose"}>{round.isCorrect ? "Correct" : "Erreur"}</Badge>
        <span>{round.elapsedTime.toFixed(1)}s</span>
      </div>
    </div>
  );
}

export function ResultsPage() {
  const [lastResult, setLastResult] = useState<GameResult | null>(null);
  const [leaderboard, setLeaderboard] = useState<GameResult[]>([]);
  const [shareStatus, setShareStatus] = useState("");
  const [discoveredCount, setDiscoveredCount] = useState(0);

  useEffect(() => {
    setLastResult(readLastResult());
    setLeaderboard(readLeaderboard());
    setDiscoveredCount(readDiscoveredTracks().length);
  }, []);

  const best = useMemo(() => leaderboard.slice().sort((a, b) => b.score - a.score)[0], [leaderboard]);
  const rounds = lastResult?.rounds ?? [];

  const share = async () => {
    if (!lastResult) {
      return;
    }

    const text = formatShareText(lastResult);
    try {
      if (navigator.share) {
        await navigator.share({ text, title: "Score MeloClash" });
      } else {
        await navigator.clipboard.writeText(text);
        setShareStatus("Résultat copié");
      }
    } catch {
      setShareStatus("Partage annulé");
    }
  };

  return (
    <div className="container page-shell app-page">
      <section className="section">
        <div className="stack">
          <Badge tone="mint">Résultats</Badge>
          <h1 className="page-title">Votre session en détail.</h1>
          <p className="lede">Score, précision, combo, temps moyen et morceaux joués restent disponibles localement.</p>
        </div>
      </section>

      {lastResult ? (
        <>
          <section className="results-grid">
            <Card className="game-card result-hero-card">
              <div className="cluster">
                <Badge tone={lastResult.mistakes.length ? "blue" : "mint"}>{performanceLabel(lastResult)}</Badge>
                <Badge>{lastResult.mode}</Badge>
                {lastResult.difficulty ? <Badge tone="rose">{lastResult.difficulty}</Badge> : null}
              </div>
              <h2 className="page-title">{lastResult.score} pts</h2>
              <p className="lede">{formatShareText(lastResult)}</p>
              <div className="stat-strip">
                <div className="stat">
                  <strong>
                    {lastResult.correct}/{lastResult.total}
                  </strong>
                  <span>bonnes réponses</span>
                </div>
                <div className="stat">
                  <strong>{lastResult.accuracy ?? Math.round((lastResult.correct / Math.max(lastResult.total, 1)) * 100)}%</strong>
                  <span>précision</span>
                </div>
                <div className="stat">
                  <strong>{lastResult.averageTime.toFixed(1)}s</strong>
                  <span>temps moyen</span>
                </div>
                <div className="stat">
                  <strong>x{lastResult.maxCombo ?? 0}</strong>
                  <span>combo max</span>
                </div>
              </div>
              <div className="cluster">
                <Link className="btn btn-primary" href="/fr/jeu?mode=quick">
                  <RefreshCw aria-hidden="true" size={18} />
                  Rejouer
                </Link>
                <Link className="btn btn-secondary" href="/fr/artistes">
                  <SlidersHorizontal aria-hidden="true" size={18} />
                  Changer mode
                </Link>
                <Button onClick={share} variant="secondary">
                  <Share2 aria-hidden="true" size={18} />
                  Partager
                </Button>
                <Link className="btn btn-secondary" href="/fr/home">
                  <Home aria-hidden="true" size={18} />
                  Accueil
                </Link>
              </div>
              {shareStatus ? <Badge tone="mint">{shareStatus}</Badge> : null}
            </Card>

            <Card className="game-card">
              <h2>Historique local</h2>
              <div className="stat-strip">
                <div className="stat">
                  <strong>{leaderboard.length}</strong>
                  <span>parties</span>
                </div>
                <div className="stat">
                  <strong>{best?.score ?? 0}</strong>
                  <span>meilleur score</span>
                </div>
                <div className="stat">
                  <strong>{discoveredCount}</strong>
                  <span>morceaux vus</span>
                </div>
              </div>
              <p className="text-muted">
                Le backend n'étant pas branché, MeloClash sauvegarde scores, historique et morceaux découverts dans ce
                navigateur.
              </p>
            </Card>
          </section>

          <section className="section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Morceaux joués</p>
                <h2 className="section-title">Revoir chaque round.</h2>
              </div>
              <Badge tone="blue">{rounds.length} questions</Badge>
            </div>
            {rounds.length ? (
              <div className="result-round-list">
                {rounds.map((round) => (
                  <RoundItem key={`${round.question}-${round.track.id}`} round={round} />
                ))}
              </div>
            ) : (
              <EmptyState message="Cette partie vient d'une ancienne version et ne contient pas le détail des rounds." title="Détails indisponibles" />
            )}
          </section>
        </>
      ) : (
        <section className="results-grid results-empty-grid">
          <Card className="game-card result-hero-card">
            <div className="cluster">
              <Badge tone="mint">Résultats locaux</Badge>
              <Badge>Après une partie</Badge>
            </div>
            <h2 className="section-title">Votre analyse apparaîtra ici.</h2>
            <p className="lede">
              Terminez un blind test pour voir le score total, la précision, le temps moyen, le combo max et le détail de
              chaque morceau joué.
            </p>
            <div className="cluster">
              <Link className="btn btn-primary" href="/fr/jeu?mode=quick">
                <RefreshCw aria-hidden="true" size={18} />
                Lancer une partie
              </Link>
              <Link className="btn btn-secondary" href="/fr/artistes">
                <SlidersHorizontal aria-hidden="true" size={18} />
                Choisir un artiste
              </Link>
            </div>
          </Card>

          <Card className="game-card result-preview-card">
            <h2>Ce qui sera enregistré</h2>
            <div className="result-preview-list">
              <span>
                <Trophy aria-hidden="true" size={18} />
                Score et rang local
              </span>
              <span>
                <ListChecks aria-hidden="true" size={18} />
                Bonnes réponses et erreurs
              </span>
              <span>
                <Clock3 aria-hidden="true" size={18} />
                Temps moyen par question
              </span>
            </div>
            <p className="text-muted">
              Tout reste dans le navigateur tant qu'aucun backend de compte ou classement global n'est connecté.
            </p>
          </Card>
        </section>
      )}

      <Leaderboard results={leaderboard} title="Classement local" />
    </div>
  );
}
