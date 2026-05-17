"use client";

import { AnswerButton } from "@/components/AnswerButton";
import type { GameChoice } from "@/features/game/types";

export function AnswerGrid({
  choices,
  correctAnswer,
  disabled,
  showFeedback = disabled,
  onAnswer,
  selectedAnswer,
  wasCorrect
}: {
  choices: GameChoice[];
  correctAnswer: string;
  disabled: boolean;
  showFeedback?: boolean;
  onAnswer: (answer: string) => void;
  selectedAnswer: string | null;
  wasCorrect: boolean;
}) {
  return (
    <div className="answer-grid" aria-label="Choix de réponse">
      {choices.map((choice, index) => (
        <AnswerButton
          disabled={disabled}
          isCorrect={showFeedback && choice.label === correctAnswer}
          isWrong={showFeedback && choice.label === selectedAnswer && !wasCorrect}
          key={`${choice.track.id}-${choice.label}-${index}`}
          label={choice.label}
          onClick={() => onAnswer(choice.label)}
          track={choice.track}
        />
      ))}
    </div>
  );
}
