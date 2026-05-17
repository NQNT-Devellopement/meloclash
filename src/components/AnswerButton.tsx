"use client";

import { useState } from "react";
import type { NormalizedTrack } from "@/types/music";
import { classNames } from "@/utils/classNames";

export function AnswerButton({
  disabled,
  isCorrect,
  isWrong,
  label,
  onClick,
  track
}: {
  disabled?: boolean;
  isCorrect?: boolean;
  isWrong?: boolean;
  label: string;
  onClick: () => void;
  track?: NormalizedTrack;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <button
      className={classNames("answer-button", isCorrect && "is-correct", isWrong && "is-wrong")}
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      {track ? (
        <>
          <span className="answer-cover" aria-hidden="true">
            {track.cover && !imageFailed ? (
              <img alt="" decoding="async" loading="lazy" onError={() => setImageFailed(true)} src={track.cover} />
            ) : (
              <span>{track.title.slice(0, 1)}</span>
            )}
          </span>
          <span className="answer-copy">
            <strong>{track.title}</strong>
            <span>{track.artist}</span>
          </span>
        </>
      ) : (
        label
      )}
    </button>
  );
}
