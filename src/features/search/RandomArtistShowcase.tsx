"use client";

import type { ReactNode } from "react";
import { RefreshCw, Shuffle } from "lucide-react";
import { ArtistCard } from "@/components/ArtistCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { classNames } from "@/utils/classNames";
import { useRandomArtists } from "@/features/search/useRandomArtists";

type RandomArtistShowcaseProps = {
  actions?: ReactNode;
  className?: string;
  heading?: string;
  headingLevel?: "h1" | "h2";
  limit?: number;
  subtitle?: string;
};

export function RandomArtistShowcase({
  actions,
  className,
  heading,
  headingLevel = "h2",
  limit = 6,
  subtitle
}: RandomArtistShowcaseProps) {
  const { artists, loading, refresh, status } = useRandomArtists(limit);
  const Heading = headingLevel;

  return (
    <div className={classNames("random-artist-showcase stack", className)}>
      <div className="random-artist-header">
        <div className="random-artist-title">
          {heading ? <Heading className="artist-section-title">{heading}</Heading> : null}
          {subtitle ? <p className="text-muted">{subtitle}</p> : null}
          <div className="cluster random-artist-meta">
            <Badge tone={status === "Fallback local" ? "rose" : "mint"}>
              <Shuffle aria-hidden="true" size={14} />
              {status}
            </Badge>
            <Badge tone="blue">{artists.length} artistes</Badge>
          </div>
        </div>
        <div className="cluster random-artist-actions">
          <Button aria-label="Mélanger les artistes populaires" disabled={loading} onClick={refresh} variant="secondary">
            <RefreshCw aria-hidden="true" className={loading ? "spin-soft" : undefined} size={17} />
            Mélanger
          </Button>
          {actions}
        </div>
      </div>

      {loading && !artists.length ? <LoadingSkeleton count={limit} /> : null}

      <div aria-busy={loading} className="grid-auto artist-showcase">
        {artists.map((artist) => (
          <ArtistCard
            genre={artist.genre}
            imageUrl={artist.imageUrl}
            key={`${artist.name}-${artist.imageUrl ?? "profile"}`}
            name={artist.name}
            tracksAvailable={artist.tracksAvailable}
          />
        ))}
      </div>
    </div>
  );
}
