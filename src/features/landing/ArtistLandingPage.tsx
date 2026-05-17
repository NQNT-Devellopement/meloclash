"use client";

import Link from "next/link";
import { Heart, Play, RefreshCw, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { TrackCard } from "@/components/TrackCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { getArtistProfile, searchArtistTracks } from "@/services/musicApi";
import type { NormalizedTrack } from "@/types/music";
import { getBestArtistImageFromTracks, readCachedArtistImage, writeCachedArtistImage } from "@/utils/artistImages";
import { isFavoriteArtist, readLeaderboard, toggleFavoriteArtist } from "@/utils/gameStorage";

export function ArtistLandingPage({ artistName }: { artistName: string }) {
  const [tracks, setTracks] = useState<NormalizedTrack[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favorite, setFavorite] = useState(false);
  const [artistScores, setArtistScores] = useState(0);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [profileImageUrl, setProfileImageUrl] = useState("");
  const artistImageUrl = profileImageUrl || getBestArtistImageFromTracks(tracks, artistName);

  useEffect(() => {
    const controller = new AbortController();
    setHeroImageFailed(false);
    setProfileImageUrl(readCachedArtistImage(artistName));
    setFavorite(isFavoriteArtist(artistName));
    setArtistScores(readLeaderboard().filter((result) => result.mode === "artist" && result.label.toLowerCase() === artistName.toLowerCase()).length);
    setLoading(true);
    setError("");

    getArtistProfile(artistName, { signal: controller.signal })
      .then((profile) => {
        if (!controller.signal.aborted && profile.imageUrl) {
          writeCachedArtistImage(artistName, profile.imageUrl);
          setProfileImageUrl(profile.imageUrl);
        }
      })
      .catch(() => undefined);

    searchArtistTracks(artistName, { signal: controller.signal })
      .then((items) => {
        const imageUrl = getBestArtistImageFromTracks(items, artistName);
        if (imageUrl) {
          writeCachedArtistImage(artistName, imageUrl);
          setProfileImageUrl((current) => current || imageUrl);
        }
        setTracks(items);
      })
      .catch((apiError: Error) => {
        if (!controller.signal.aborted) {
          setError(apiError.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [artistName]);

  return (
    <div className="container page-shell">
      <section className="grid-two">
        <div className="stack">
          <div className="cluster">
            <Badge tone="mint">Blind test artiste</Badge>
            <Badge>10 questions</Badge>
          </div>
          <h1 className="page-title">Blind test {artistName}</h1>
          <p className="lede">
            Testez vos connaissances sur {artistName} avec des extraits courts récupérés dynamiquement. Les titres sans
            preview audio sont exclus pour garder une partie fluide.
          </p>
          <div className="cluster">
            <Link className="btn btn-primary" href={`/fr/jeu?artist=${encodeURIComponent(artistName)}`}>
              <Play aria-hidden="true" size={18} />
              Jouer maintenant
            </Link>
            <Button
              onClick={() => {
                toggleFavoriteArtist(artistName);
                setFavorite(isFavoriteArtist(artistName));
              }}
              variant="secondary"
            >
              <Heart aria-hidden="true" fill={favorite ? "currentColor" : "none"} size={18} />
              {favorite ? "Favori" : "Ajouter aux favoris"}
            </Button>
            <Link className="btn btn-secondary" href="/fr/artistes">
              Changer d'artiste
            </Link>
          </div>
        </div>
        <Card className="game-card">
          {artistImageUrl && !heroImageFailed ? (
            <span className="artist-art artist-photo artist-photo-lg" aria-hidden="true">
              <img alt="" decoding="async" loading="lazy" onError={() => setHeroImageFailed(true)} src={artistImageUrl} />
            </span>
          ) : (
            <span className="artist-art artist-photo-lg" aria-hidden="true">
              {artistName.slice(0, 1)}
            </span>
          )}
          <h2>Pourquoi jouer ce quiz ?</h2>
          <p className="text-muted">
            Une partie propose plusieurs extraits différents, des mauvaises réponses issues de l'API et un score basé
            sur votre rapidité.
          </p>
          <div className="cluster">
            <Badge tone="blue">{tracks.length ? `${tracks.length} previews détectées` : "Previews live"}</Badge>
            <Badge tone="mint">
              <Trophy aria-hidden="true" size={15} />
              {artistScores} scores locaux
            </Badge>
          </div>
        </Card>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Titres disponibles</p>
            <h2 className="section-title">Aperçu API.</h2>
          </div>
          <Button onClick={() => window.location.reload()} variant="secondary">
            <RefreshCw aria-hidden="true" size={18} />
            Rafraîchir
          </Button>
        </div>
        {loading ? <LoadingSkeleton count={4} /> : null}
        {error ? <ErrorState message={error} title="Impossible de charger les titres" /> : null}
        {!loading && !error && tracks.length ? (
          <div className="stack">
            {tracks.slice(0, 8).map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </div>
        ) : null}
        {!loading && !error && !tracks.length ? (
          <EmptyState
            message="Aucune preview exploitable n'a ete trouvee pour cet artiste. Essayez une recherche plus large."
            title="Pas de preview"
          />
        ) : null}
      </section>

      <section className="grid-auto">
        <Card className="stack">
          <h3>Albums detectes</h3>
          <p className="text-muted">
            {[...new Set(tracks.map((track) => track.album).filter(Boolean))].slice(0, 5).join(", ") || "Les albums apparaitront quand les previews seront chargees."}
          </p>
        </Card>
        <Card className="stack">
          <h3>Sources audio</h3>
          <p className="text-muted">
            Deezer est prioritaire. iTunes complète seulement quand aucune preview exploitable n'est disponible.
          </p>
        </Card>
        <Card className="stack">
          <h3>Artistes similaires</h3>
          <p className="text-muted">
            {tracks
              .map((track) => track.artist)
              .filter((artist) => artist.toLowerCase() !== artistName.toLowerCase())
              .slice(0, 4)
              .join(", ") || "Les artistes invites ou proches apparaissent selon les metadonnees API."}
          </p>
        </Card>
      </section>
    </div>
  );
}
