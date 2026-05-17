"use client";

import { CheckCircle2, Clock3, Flame, Music2, ShieldCheck, Trophy } from "lucide-react";
import { AudioPreviewPlayer, type AudioPreviewPlayerHandle } from "@/components/AudioPreviewPlayer";
import { TrackRevealCard } from "@/components/TrackRevealCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import type { GameDifficulty, GameMode } from "@/types/music";
import type { GameQuestion, GameStats } from "@/features/game/types";
import type { ModeRules } from "@/features/game/gameRules";
import { AnswerGrid } from "@/features/game/components/AnswerGrid";
import { GameProgressHeader } from "@/features/game/components/GameProgressHeader";
import { ScorePanel } from "@/features/game/components/ScorePanel";
import { RefObject } from "react";

export function RoundView({
  audioError,
  currentIndex,
  difficulty,
  fallbackLoading,
  globalTimeLeft,
  isAnswered,
  mode,
  modeLabel,
  onAnswer,
  onAudioError,
  onExit,
  onFirstPlay,
  onNext,
  playerRef,
  progress,
  question,
  questionsLength,
  roundCountdown,
  rules,
  selectedAnswer,
  shouldEndAfterReveal,
  stats,
  timeLeft,
  timerActive,
  wasCorrect
}: {
  audioError: string;
  currentIndex: number;
  difficulty: GameDifficulty;
  fallbackLoading: boolean;
  globalTimeLeft: number | null;
  isAnswered: boolean;
  mode: GameMode;
  modeLabel: string;
  onAnswer: (answer: string) => void;
  onAudioError: () => void;
  onExit: () => void;
  onFirstPlay: () => Promise<void> | void;
  onNext: () => void;
  playerRef: RefObject<AudioPreviewPlayerHandle | null>;
  progress: number;
  question: GameQuestion;
  questionsLength: number;
  roundCountdown: number | null;
  rules: ModeRules;
  selectedAnswer: string | null;
  shouldEndAfterReveal: boolean;
  stats: GameStats;
  timeLeft: number;
  timerActive: boolean;
  wasCorrect: boolean;
}) {
  return (
    <div className="container page-shell app-page">
      <section className="game-shell pro-game-shell">
        {roundCountdown !== null ? (
          <RoundCountdownOverlay count={roundCountdown} imageUrl={mode === "artist" ? question.track.artistImage : undefined} label={modeLabel} />
        ) : null}

        <GameProgressHeader
          currentIndex={currentIndex}
          difficulty={difficulty}
          mode={mode}
          modeLabel={modeLabel}
          onExit={onExit}
          rules={rules}
        />

        <ScorePanel globalTimeLeft={globalTimeLeft} mode={mode} rules={rules} stats={stats} timeLeft={timeLeft} />

        <div className="progress-block">
          <div className="progress-label">
            <span>Progression</span>
            <strong>
              {currentIndex + 1}/{questionsLength}
            </strong>
          </div>
          <div aria-label="Progression de la partie" className="progress-track">
            <div className="progress-fill" style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
        </div>

        <div className="play-area round-transition-frame" key={`${currentIndex}-${question.track.id}`}>
          <Card className="question-card play-card">
            <AudioPreviewPlayer
              isRevealed={isAnswered}
              onAudioError={onAudioError}
              onFirstPlay={onFirstPlay}
              ref={playerRef}
              resetKey={`${question.track.id}-${question.track.previewUrl}`}
              track={question.track}
            />
            {audioError ? <ErrorState message={audioError} title={fallbackLoading ? "Recherche fallback" : "Audio indisponible"} /> : null}
          </Card>

          <aside className="answer-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Réponses</p>
                <h2>Choisissez le bon titre</h2>
              </div>
              <Badge tone={timerActive ? "rose" : "blue"}>{timerActive ? "Timer actif" : "En attente"}</Badge>
            </div>
            <AnswerGrid
              choices={question.choices}
              correctAnswer={question.correct}
              disabled={isAnswered || roundCountdown !== null}
              onAnswer={onAnswer}
              selectedAnswer={selectedAnswer}
              showFeedback={isAnswered}
              wasCorrect={wasCorrect}
            />
            {!isAnswered ? (
              <div className="hint-strip">
                <Clock3 aria-hidden="true" size={17} />
                Lancez l'extrait pour démarrer le timer.
              </div>
            ) : (
              <>
                {stats.lastBreakdown ? (
                  <div className="score-explain compact">
                    <strong>{stats.lastPoints && stats.lastPoints > 0 ? `+${stats.lastPoints} points` : `${stats.lastPoints ?? 0} point`}</strong>
                    <span>
                      base {stats.lastBreakdown.base}, vitesse +{stats.lastBreakdown.speedBonus}, combo +
                      {stats.lastBreakdown.comboBonus}, difficulté x{stats.lastBreakdown.difficultyMultiplier}
                    </span>
                  </div>
                ) : null}
                <TrackRevealCard
                  isCorrect={wasCorrect}
                  onNext={onNext}
                  onReplay={() => void playerRef.current?.replay()}
                  selectedAnswer={selectedAnswer ?? ""}
                  showFinalLabel={shouldEndAfterReveal}
                  track={question.track}
                />
              </>
            )}
          </aside>
        </div>

        {isAnswered && wasCorrect ? (
          <div className="correct-feedback-burst" aria-live="polite" key={`${currentIndex}-${stats.lastPoints ?? 0}`}>
            <span>
              <CheckCircle2 aria-hidden="true" size={20} />
              Bonne réponse
            </span>
            <strong>+{Math.max(0, stats.lastPoints ?? 0)}</strong>
            <small>{shouldEndAfterReveal ? "Résultats en cours..." : "Question suivante..."}</small>
          </div>
        ) : null}

        <div className="game-footer-strip">
          <span>
            <Flame aria-hidden="true" size={16} />
            {rules.scoreHint}
          </span>
          <span>
            <Trophy aria-hidden="true" size={16} />
            Bonus perfect en fin de partie
          </span>
          <span>
            <ShieldCheck aria-hidden="true" size={16} />
            Source preview : Deezer puis iTunes
          </span>
        </div>
      </section>
    </div>
  );
}

function RoundCountdownOverlay({ count, imageUrl, label }: { count: number; imageUrl?: string; label: string }) {
  return (
    <div className="round-countdown-overlay" role="status" aria-live="polite">
      <div className="round-countdown-card">
        <div className="round-countdown-avatar" aria-hidden="true">
          {imageUrl ? <img alt="" decoding="async" src={imageUrl} /> : <Music2 size={42} />}
        </div>
        <strong>{label}</strong>
        <span>La partie commence dans</span>
        <b key={count}>{count}</b>
        <small>Préparez-vous !</small>
      </div>
    </div>
  );
}
