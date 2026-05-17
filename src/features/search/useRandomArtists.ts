"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { popularArtists, popularGenres } from "@/data/site";
import { getArtistProfile, getRandomTracksByGenre } from "@/services/musicApi";
import type { NormalizedTrack } from "@/types/music";

export type RandomArtist = {
  genre: string;
  imageUrl?: string;
  name: string;
  tracksAvailable?: number;
};

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function fallbackArtists(limit: number, randomize = false): RandomArtist[] {
  return (randomize ? shuffle(popularArtists) : popularArtists)
    .slice(0, limit)
    .map((artist) => ({
      genre: artist.genre,
      imageUrl: artist.imageUrl,
      name: artist.name
    }));
}

function artistsFromTracks(tracks: NormalizedTrack[]): RandomArtist[] {
  const byArtist = new Map<string, RandomArtist>();

  tracks.forEach((track) => {
    const key = normalizeName(track.artist);
    const current = byArtist.get(key) ?? {
      genre: track.source === "deezer" ? "Deezer preview" : "iTunes preview",
      imageUrl: track.artistImage,
      name: track.artist,
      tracksAvailable: 0
    };

    current.imageUrl ||= track.artistImage;
    current.tracksAvailable = (current.tracksAvailable ?? 0) + 1;
    byArtist.set(key, current);
  });

  return [...byArtist.values()].filter((artist) => artist.name);
}

function mergeArtists(apiArtists: RandomArtist[], fallback: RandomArtist[], limit: number) {
  const seen = new Set<string>();
  const merged: RandomArtist[] = [];

  [...shuffle(apiArtists), ...fallback].forEach((artist) => {
    const key = normalizeName(artist.name);
    if (seen.has(key) || merged.length >= limit) {
      return;
    }

    seen.add(key);
    merged.push(artist);
  });

  return merged;
}

async function hydrateMissingArtistImages(artists: RandomArtist[], signal: AbortSignal) {
  const nextArtists = await Promise.all(
    artists.map(async (artist) => {
      if (artist.imageUrl) {
        return artist;
      }

      try {
        const profile = await getArtistProfile(artist.name, { signal });
        return {
          ...artist,
          imageUrl: profile.imageUrl
        };
      } catch {
        return artist;
      }
    })
  );

  return nextArtists;
}

export function useRandomArtists(limit = 6) {
  const [artists, setArtists] = useState<RandomArtist[]>(() => fallbackArtists(limit));
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Selection live");
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const genre = shuffle(popularGenres)[0] ?? popularGenres[0];

    setLoading(true);
    setStatus("Chart live");

    try {
      const tracks = await getRandomTracksByGenre(genre.slug, { signal: controller.signal });
      if (controller.signal.aborted) {
        return;
      }

      const fallback = fallbackArtists(limit, true);
      const hydratedArtists = await hydrateMissingArtistImages(mergeArtists(artistsFromTracks(tracks), fallback, limit), controller.signal);
      if (controller.signal.aborted) {
        return;
      }

      const nextArtists = mergeArtists(
        hydratedArtists.filter((artist) => artist.imageUrl),
        fallback,
        limit
      );
      setArtists(nextArtists.length ? nextArtists : fallback);
      setStatus(`Chart ${genre.name}`);
    } catch {
      if (controller.signal.aborted) {
        return;
      }

      setArtists(fallbackArtists(limit, true));
      setStatus("Fallback local");
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }

      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  }, [limit]);

  useEffect(() => {
    const refreshTimer = window.setTimeout(() => {
      void refresh();
    }, 120);

    return () => {
      window.clearTimeout(refreshTimer);
      abortRef.current?.abort();
    };
  }, [refresh]);

  return {
    artists,
    loading,
    refresh,
    status
  };
}
