"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { useState } from "react";
import type { NormalizedTrack } from "@/types/music";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function TrackCard({ track }: { track: NormalizedTrack }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <Card className="track-card">
      <div className="track-cover">
        {track.cover && !imageFailed ? (
          <img alt={`Pochette de ${track.album}`} decoding="async" loading="lazy" onError={() => setImageFailed(true)} src={track.cover} />
        ) : (
          <span className="cover-placeholder" aria-hidden="true">
            {track.title.slice(0, 1)}
          </span>
        )}
      </div>
      <div>
        <h3>{track.title}</h3>
        <p className="text-muted">
          {track.artist} · {track.album}
        </p>
        <Badge tone={track.source === "deezer" ? "blue" : "rose"}>{track.source}</Badge>
      </div>
      <Link className="btn btn-secondary" href={`/fr/jeu?artist=${encodeURIComponent(track.artist)}`}>
        <Play aria-hidden="true" size={18} />
        Jouer
      </Link>
    </Card>
  );
}
