"use client";

import { useCallback } from "react";
import { popularGenres } from "@/data/site";
import { getRandomTracksByGenre, searchArtistTracks, searchTracks } from "@/services/musicApi";
import type { GameDifficulty, GameMode, NormalizedTrack } from "@/types/music";
import type { StartConfig } from "@/features/game/types";
import { buildQuestions, getModeName, getRandomSeedGenre, uniqueTracks } from "@/features/game/gameRules";

type LoadTrackChoicesOptions = {
  config: StartConfig;
  difficulty: GameDifficulty;
  signal?: AbortSignal;
};

async function loadOptionalTracks(loader: () => Promise<NormalizedTrack[]>, signal?: AbortSignal) {
  try {
    return await loader();
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }

    return [];
  }
}

export function useTrackChoices() {
  const loadTrackChoices = useCallback(async ({ config, difficulty, signal }: LoadTrackChoicesOptions) => {
    let tracks: NormalizedTrack[] = [];
    let nextMode: GameMode = config.mode ?? "quick";
    let nextLabel = "Mode rapide";

    if (config.artist) {
      nextMode = "artist";
      nextLabel = config.artist;
      tracks = await loadOptionalTracks(() => searchArtistTracks(config.artist!, { signal }), signal);
      if (tracks.length < 12) {
        const artistHits = await loadOptionalTracks(() => searchTracks(`${config.artist} hits`, { signal }), signal);
        tracks = uniqueTracks([...tracks, ...artistHits]);
      }
      if (tracks.length < 4) {
        throw new Error(`Pas assez de previews jouables pour ${config.artist}. Essayez un autre artiste ou le mode rapide.`);
      }
    } else if (config.genre) {
      nextMode = "genre";
      const genreEntry = popularGenres.find(
        (item) => item.slug === config.genre || item.name.toLowerCase() === config.genre?.toLowerCase()
      );
      nextLabel = genreEntry?.name ?? config.genre;
      tracks = await getRandomTracksByGenre(config.genre, { signal });
      if (tracks.length < 12) {
        tracks = uniqueTracks([...tracks, ...(await searchTracks(`${nextLabel} hits`, { signal }))]);
      }
    } else if (config.decade) {
      nextMode = "decade";
      nextLabel = `Années ${config.decade.replace("s", "")}`;
      tracks = await searchTracks(`${config.decade} hits`, { signal });
    } else if (nextMode === "survival" || nextMode === "chrono" || nextMode === "perfect" || nextMode === "training") {
      const seedGenre = getRandomSeedGenre();
      nextLabel = getModeName(nextMode);
      tracks = await getRandomTracksByGenre(seedGenre.slug, { signal });
      if (tracks.length < 12) {
        tracks = uniqueTracks([...tracks, ...(await searchTracks(`${seedGenre.name} hits`, { signal }))]);
      }
    } else {
      const randomGenre = getRandomSeedGenre();
      nextMode = "quick";
      nextLabel = `Mode rapide ${randomGenre.name}`;
      tracks = await getRandomTracksByGenre(randomGenre.slug, { signal });
      if (tracks.length < 12) {
        tracks = uniqueTracks([...tracks, ...(await searchTracks("top hits France", { signal }))]);
      }
    }

    return {
      mode: nextMode,
      modeLabel: nextLabel,
      questions: buildQuestions(tracks, difficulty, nextMode)
    };
  }, []);

  const loadFallbackPreview = useCallback(
    async (track: NormalizedTrack, signal?: AbortSignal) =>
      (await searchTracks(`${track.title} ${track.artist}`, { signal })).find(
        (item) => item.previewUrl && item.previewUrl !== track.previewUrl
      ) ?? null,
    []
  );

  return {
    loadFallbackPreview,
    loadTrackChoices
  };
}
