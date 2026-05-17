import type { GameResult, NormalizedTrack } from "@/types/music";

const LAST_RESULT_KEY = "meloclash:last-result";
const LEADERBOARD_KEY = "meloclash:leaderboard";
const FAVORITE_ARTISTS_KEY = "meloclash:favorite-artists";
const RECENT_ARTISTS_KEY = "meloclash:recent-artists";
const DISCOVERED_TRACKS_KEY = "meloclash:discovered-tracks";
const PLAYER_PROFILE_KEY = "meloclash:profile";

type PlayerProfile = {
  email?: string;
  name?: string;
};

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(key, JSON.stringify(value));
}

export function readLastResult(): GameResult | null {
  return readJson<GameResult | null>(LAST_RESULT_KEY, null);
}

export function readLeaderboard(): GameResult[] {
  return readJson<GameResult[]>(LEADERBOARD_KEY, []);
}

export function readProfile(): PlayerProfile {
  return readJson<PlayerProfile>(PLAYER_PROFILE_KEY, { name: "Joueur" });
}

export function saveResult(result: GameResult) {
  const nextLeaderboard = [result, ...readLeaderboard()].slice(0, 100);
  writeJson(LAST_RESULT_KEY, result);
  writeJson(LEADERBOARD_KEY, nextLeaderboard);

  if (result.mode === "artist") {
    addRecentArtist(result.label);
  }

  if (result.rounds?.length) {
    addDiscoveredTracks(result.rounds.map((round) => round.track));
  }
}

export function readFavoriteArtists(): string[] {
  return readJson<string[]>(FAVORITE_ARTISTS_KEY, []);
}

export function isFavoriteArtist(name: string) {
  return readFavoriteArtists().some((artist) => artist.toLowerCase() === name.toLowerCase());
}

export function toggleFavoriteArtist(name: string): string[] {
  const normalized = name.trim();
  if (!normalized) {
    return readFavoriteArtists();
  }

  const current = readFavoriteArtists();
  const exists = current.some((artist) => artist.toLowerCase() === normalized.toLowerCase());
  const next = exists ? current.filter((artist) => artist.toLowerCase() !== normalized.toLowerCase()) : [normalized, ...current];
  writeJson(FAVORITE_ARTISTS_KEY, next.slice(0, 24));
  return next.slice(0, 24);
}

export function readRecentArtists(): string[] {
  return readJson<string[]>(RECENT_ARTISTS_KEY, []);
}

export function addRecentArtist(name: string) {
  const normalized = name.trim();
  if (!normalized) {
    return;
  }

  const next = [normalized, ...readRecentArtists().filter((artist) => artist.toLowerCase() !== normalized.toLowerCase())];
  writeJson(RECENT_ARTISTS_KEY, next.slice(0, 12));
}

export function readDiscoveredTracks(): NormalizedTrack[] {
  return readJson<NormalizedTrack[]>(DISCOVERED_TRACKS_KEY, []);
}

export function addDiscoveredTracks(tracks: NormalizedTrack[]) {
  const current = readDiscoveredTracks();
  const seen = new Set<string>();
  const next = [...tracks, ...current].filter((track) => {
    const key = `${track.title.toLowerCase()}::${track.artist.toLowerCase()}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return Boolean(track.previewUrl);
  });

  writeJson(DISCOVERED_TRACKS_KEY, next.slice(0, 60));
}

export function getBestScore(results = readLeaderboard()) {
  return results.slice().sort((a, b) => b.score - a.score)[0] ?? null;
}

export function formatShareText(result: GameResult) {
  return `J'ai fait ${result.correct}/${result.total} sur MeloClash avec ${result.label} - score ${result.score}`;
}
