"use client";

import { useEffect, useMemo, useState } from "react";
import { Dices, Filter, Heart, ListMusic, RotateCcw } from "lucide-react";
import { ArtistCard } from "@/components/ArtistCard";
import { SearchBar } from "@/components/SearchBar";
import { TrackCard } from "@/components/TrackCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { popularArtists, popularGenres } from "@/data/site";
import { MusicApiError, searchTracks } from "@/services/musicApi";
import type { NormalizedTrack } from "@/types/music";
import { readFavoriteArtists, readRecentArtists } from "@/utils/gameStorage";
import { RandomArtistShowcase } from "@/features/search/RandomArtistShowcase";

type FilterMode = "tendances" | "artistes" | "titres" | "genres";

export function ArtistSearchPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterMode>("tendances");
  const [tracks, setTracks] = useState<NormalizedTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentArtists, setRecentArtists] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(readFavoriteArtists());
    setRecentArtists(readRecentArtists());
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setTracks([]);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const debounce = window.setTimeout(() => {
      setLoading(true);
      setError("");

      searchTracks(query, { signal: controller.signal })
        .then((items) => {
          if (!controller.signal.aborted) {
            setTracks(items);
            setFilter((current) => (current === "tendances" ? "titres" : current));
          }
        })
        .catch((searchError: Error) => {
          if (!controller.signal.aborted) {
            setError(searchError instanceof MusicApiError ? searchError.message : "Recherche musicale indisponible.");
            setTracks([]);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setLoading(false);
          }
        });
    }, 300);

    return () => {
      window.clearTimeout(debounce);
      controller.abort();
    };
  }, [query]);

  const artists = useMemo(() => {
    const map = new Map<string, { count: number; imageUrl?: string; name: string }>();
    tracks.forEach((track) => {
      const current = map.get(track.artist) ?? { count: 0, imageUrl: track.artistImage, name: track.artist };
      current.count += 1;
      current.imageUrl ||= track.artistImage;
      map.set(track.artist, current);
    });
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [tracks]);

  const hasQuery = query.trim().length >= 2;

  const randomArtist = () => {
    const artist = popularArtists[Math.floor(Math.random() * popularArtists.length)];
    if (artist) {
      setQuery(artist.name);
      setFilter("titres");
    }
  };

  return (
    <div className="container page-shell artist-search-page">
      <section className="artist-search-hero">
        <div className="search-orbit">
          <SearchBar
            onChange={setQuery}
            onClear={() => setQuery("")}
            placeholder="Rechercher n'importe quel artiste..."
            value={query}
          />
          <button aria-label="Choisir un artiste au hasard" className="icon-button search-random" onClick={randomArtist} type="button">
            <Dices aria-hidden="true" size={20} />
          </button>
        </div>
        <div className="tabs artist-tabs" role="tablist" aria-label="Filtres de recherche">
          {(["tendances", "artistes", "titres", "genres"] as FilterMode[]).map((item) => (
            <button
              aria-selected={filter === item}
              className="tab"
              key={item}
              onClick={() => setFilter(item)}
              role="tab"
              type="button"
            >
              {item === "tendances" ? "Populaires" : item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </section>

      <section className="search-layout artist-results-layout">
        <div className="stack">
          {loading ? <LoadingSkeleton count={4} /> : null}
          {error ? <ErrorState message={error} title="Recherche indisponible" /> : null}
          {!loading && !error && filter === "tendances" ? (
            <RandomArtistShowcase
              actions={
                <Button onClick={() => setFilter("artistes")} variant="primary">
                  Afficher plus d'artistes
                </Button>
              }
              heading="Artistes populaires"
              headingLevel="h1"
              subtitle="Une sélection aléatoire renouvelée avec les previews disponibles."
            />
          ) : null}
          {!loading && !error && filter === "artistes" ? (
            artists.length ? (
              <div className="grid-auto artist-showcase">
                {artists.map((artist) => (
                  <ArtistCard imageUrl={artist.imageUrl} key={artist.name} name={artist.name} tracksAvailable={artist.count} />
                ))}
              </div>
            ) : (
              <EmptyState
                message={hasQuery ? "Aucun artiste avec preview exploitable pour cette recherche." : "Tapez au moins deux caractères pour lancer la recherche."}
                title="Aucun artiste"
              />
            )
          ) : null}
          {!loading && !error && filter === "titres" ? (
            tracks.length ? (
              <div className="stack">
                {tracks.slice(0, 18).map((track) => (
                  <TrackCard key={track.id} track={track} />
                ))}
              </div>
            ) : (
              <EmptyState
                message={hasQuery ? "Aucun titre avec preview audio n'a été retourné." : "Essayez un artiste, un titre ou un style musical."}
                title="Aucun titre"
              />
            )
          ) : null}
          {!loading && !error && filter === "genres" ? (
            <div className="grid-auto">
              {popularGenres.map((genre) => (
                <Card className="game-card" key={genre.slug}>
                  <div className="game-card-head">
                    <span className="feature-icon" aria-hidden="true">
                      <ListMusic size={22} />
                    </span>
                    <h3>{genre.name}</h3>
                  </div>
                  <p className="text-muted">{genre.tone}</p>
                  <a className="btn btn-secondary" href={`/fr/genre/${genre.slug}`}>
                    Jouer
                  </a>
                </Card>
              ))}
            </div>
          ) : null}
        </div>

        <div className="artist-utility-stack">
          <Card className="stack">
            <div className="cluster">
              <Badge tone="blue">
                <Filter aria-hidden="true" size={16} />
                API live
              </Badge>
            </div>
            <h2>Recherche propre</h2>
            <p className="text-muted">
              Deezer est interrogé en priorité. Si aucune preview exploitable n'est disponible, MeloClash complète avec
              iTunes Search API.
            </p>
            <Button onClick={() => setQuery("Daft Punk")} variant="secondary">
              Essayer Daft Punk
            </Button>
          </Card>

          <Card className="stack">
            <div className="cluster">
              <Badge tone="rose">
                <Heart aria-hidden="true" size={15} />
                Favoris
              </Badge>
              <Badge tone="blue">
                <RotateCcw aria-hidden="true" size={15} />
                Historique
              </Badge>
            </div>
            <h2>Vos raccourcis</h2>
            {favorites.length ? (
              <div className="cluster">
                {favorites.slice(0, 6).map((artist) => (
                  <button className="tab" key={artist} onClick={() => setQuery(artist)} type="button">
                    {artist}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-muted">Ajoutez un artiste en favori pour le retrouver ici.</p>
            )}
            {recentArtists.length ? (
              <div className="cluster">
                {recentArtists.slice(0, 6).map((artist) => (
                  <button className="tab" key={artist} onClick={() => setQuery(artist)} type="button">
                    {artist}
                  </button>
                ))}
              </div>
            ) : null}
          </Card>
        </div>
      </section>
    </div>
  );
}
