"use client";

import { Radio } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getRandomTracksByGenre } from "@/services/musicApi";
import type { NormalizedTrack } from "@/types/music";

function DemoCover({ track }: { track: NormalizedTrack }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="demo-cover" aria-hidden="true">
      {track.cover && !failed ? (
        <img alt="" decoding="async" loading="lazy" onError={() => setFailed(true)} src={track.cover} />
      ) : (
        <span>M</span>
      )}
    </div>
  );
}

export function HomeLiveDemo() {
  const [tracks, setTracks] = useState<NormalizedTrack[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    getRandomTracksByGenre("pop", { signal: controller.signal })
      .then((items) => setTracks(items.slice(0, 3)))
      .catch(() => setTracks([]));

    return () => controller.abort();
  }, []);

  const activeTrack = tracks[0];

  return (
    <Card className="hero-panel home-console live-demo-card">
      <div className="console-header">
        <Badge tone="mint">API live</Badge>
        <span>{activeTrack ? activeTrack.source === "deezer" ? "Deezer preview" : "iTunes preview" : "Chargement"}</span>
      </div>
      <div className="home-player-preview">
        {activeTrack ? (
          <DemoCover track={activeTrack} />
        ) : (
          <div className="cover-placeholder" aria-hidden="true">
            ?
          </div>
        )}
        <div className="stack">
          <div>
            <p className="eyebrow">Question 1/10</p>
            <h2>Mystery track</h2>
          </div>
          <div className="waveform-demo" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, index) => (
              <span key={index} style={{ transform: `scaleY(${0.35 + ((index * 7) % 10) / 12})` }} />
            ))}
          </div>
          <div className="audio-progress" aria-hidden="true">
            <div style={{ transform: "scaleX(0.42)" }} />
          </div>
          <div className="cluster">
            <Badge tone="blue">+860 vitesse</Badge>
            <Badge>Combo x3</Badge>
          </div>
        </div>
      </div>
      <div className="demo-cover-strip" aria-hidden="true">
        {tracks.map((track, index) => (
          <DemoCover key={`${track.id}-${index}`} track={track} />
        ))}
        {!tracks.length ? (
          <>
            <span />
            <span />
            <span />
          </>
        ) : null}
      </div>
      <div className="stat-strip">
        <div className="stat">
          <strong>10</strong>
          <span>questions</span>
        </div>
        <div className="stat">
          <strong>30s</strong>
          <span>preview</span>
        </div>
        <div className="stat">
          <strong>
            <Radio aria-hidden="true" size={18} />
          </strong>
          <span>source légale</span>
        </div>
      </div>
    </Card>
  );
}
