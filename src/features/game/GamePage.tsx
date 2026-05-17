"use client";

import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { Button } from "@/components/ui/Button";
import { RefreshCw } from "lucide-react";
import Link from "next/link";
import { GameFinished } from "@/features/game/components/GameFinished";
import { GameSetup } from "@/features/game/components/GameSetup";
import { RoundView } from "@/features/game/components/RoundView";
import { useGameSession } from "@/features/game/hooks/useGameSession";

export function GamePage() {
  const game = useGameSession();

  if (game.phase === "setup") {
    return <GameSetup difficulty={game.difficulty} onDifficultyChange={game.setDifficulty} setupCards={game.setupCards} />;
  }

  if (game.phase === "loading") {
    return (
      <div className="container page-shell app-page">
        <section className="section">
          <div className="page-kicker">
            <span className="badge badge-blue">API musicale</span>
            <span className="badge">Deezer puis iTunes</span>
          </div>
          <h1 className="page-title">Préparation de la partie.</h1>
          <p className="lede">Recherche des previews, suppression des doublons et construction des mauvaises réponses.</p>
          <LoadingSkeleton count={5} />
        </section>
      </div>
    );
  }

  if (game.phase === "error") {
    return (
      <div className="container page-shell app-page">
        <ErrorState
          action={
            <div className="cluster">
              <Button disabled={game.isStarting} onClick={() => game.startGame({ mode: "quick" })}>
                <RefreshCw aria-hidden="true" size={18} />
                Réessayer
              </Button>
              <Link className="btn btn-secondary" href="/fr/artistes">
                Changer d'artiste
              </Link>
            </div>
          }
          message={game.error || "Le service musical n'a pas fourni assez de previews pour cette partie."}
          title="Partie indisponible"
        />
      </div>
    );
  }

  if (game.phase === "finished" && game.result) {
    return (
      <GameFinished
        isStarting={game.isStarting}
        lastStartConfig={game.lastStartConfig}
        onReplay={game.startGame}
        onShare={game.shareResult}
        result={game.result}
        shareStatus={game.shareStatus}
        stats={game.stats}
      />
    );
  }

  if (!game.currentQuestion) {
    return (
      <div className="container page-shell app-page">
        <EmptyState message="Aucune question disponible pour cette partie." title="Partie vide" />
      </div>
    );
  }

  return (
    <RoundView
      audioError={game.audioError}
      currentIndex={game.currentIndex}
      difficulty={game.difficulty}
      fallbackLoading={game.fallbackLoading}
      globalTimeLeft={game.timer.globalTimeLeft}
      isAnswered={game.isAnswered}
      mode={game.mode}
      modeLabel={game.modeLabel}
      onAnswer={game.handleAnswer}
      onAudioError={game.handleAudioError}
      onExit={game.exitToSetup}
      onFirstPlay={game.onFirstPlay}
      onNext={game.goNext}
      playerRef={game.playerRef}
      progress={game.progress}
      question={game.currentQuestion}
      questionsLength={game.questions.length}
      roundCountdown={game.roundCountdown}
      rules={game.modeRules}
      selectedAnswer={game.selectedAnswer}
      shouldEndAfterReveal={game.shouldEndAfterReveal}
      stats={game.stats}
      timeLeft={game.timer.timeLeft}
      timerActive={game.timer.timerActive}
      wasCorrect={game.wasCorrect}
    />
  );
}
