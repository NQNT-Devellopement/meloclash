"use client";

import Link from "next/link";
import { CheckCircle2, ExternalLink, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import type { NormalizedTrack } from "@/types/music";
import { slugify } from "@/data/site";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function TrackRevealCard({
  isCorrect,
  onNext,
  onReplay,
  selectedAnswer,
  showFinalLabel,
  track
}: {
  isCorrect: boolean;
  onNext: () => void;
  onReplay: () => void;
  selectedAnswer: string;
  showFinalLabel?: boolean;
  track: NormalizedTrack;
}) {
  const artistSlug = slugify(track.artist.split(",")[0] ?? track.artist);
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Card className="track-reveal-card liquid-reveal" aria-live="polite">
      <div className="reveal-cover">
        {track.cover && !imageFailed ? (
          <img alt={`Pochette de ${track.album}`} decoding="async" loading="lazy" onError={() => setImageFailed(true)} src={track.cover} />
        ) : (
          <div className="cover-placeholder" aria-hidden="true">
            M
          </div>
        )}
      </div>

      <div className="reveal-content">
        <div className="cluster">
          <Badge tone={isCorrect ? "mint" : "rose"}>
            {isCorrect ? <CheckCircle2 aria-hidden="true" size={15} /> : <XCircle aria-hidden="true" size={15} />}
            {isCorrect ? "Bonne réponse" : selectedAnswer === "__timeout" ? "Temps écoulé" : "Mauvaise réponse"}
          </Badge>
          <Badge tone={track.source === "deezer" ? "blue" : "rose"}>{track.source === "deezer" ? "Deezer" : "iTunes"}</Badge>
        </div>
        <div>
          <h3>{track.title}</h3>
          <p className="text-muted">
            {track.artist} · {track.album}
          </p>
        </div>
        {!isCorrect && selectedAnswer !== "__timeout" ? <p className="answer-note">Votre réponse : {selectedAnswer}</p> : null}
      </div>

      <div className="reveal-actions">
        <Button onClick={onReplay} variant="secondary">
          <RotateCcw aria-hidden="true" size={18} />
          Rejouer l'extrait
        </Button>
        <Link className="btn btn-secondary" href={`/blind-test-artiste/${artistSlug}`}>
          <ExternalLink aria-hidden="true" size={18} />
          Voir artiste
        </Link>
        <Button onClick={onNext}>{showFinalLabel ? "Voir les résultats" : "Prochaine question"}</Button>
      </div>
    </Card>
  );
}
