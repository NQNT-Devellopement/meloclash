import { popularGenres } from "@/data/site";
import type { ArtistProfile, MusicApiResponse, NormalizedTrack } from "@/types/music";
import type { MusicApiErrorCode } from "@/services/musicApi";

type CacheEntry = {
  expiresAt: number;
  tracks: NormalizedTrack[];
};

type ArtistProfileCacheEntry = {
  expiresAt: number;
  profile: ArtistProfile;
};

type DeezerTrack = {
  id: number;
  title?: string;
  readable?: boolean;
  duration?: number;
  preview?: string;
  artist?: {
    name?: string;
    picture_medium?: string;
    picture_big?: string;
    picture_xl?: string;
  };
  album?: {
    title?: string;
    cover_medium?: string;
    cover_big?: string;
    cover_xl?: string;
  };
};

type DeezerArtist = {
  id?: number;
  name?: string;
  picture?: string;
  picture_medium?: string;
  picture_big?: string;
  picture_xl?: string;
};

type ITunesTrack = {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
};

const CACHE_TTL = 1000 * 60 * 15;
const cache = new Map<string, CacheEntry>();
const artistProfileCache = new Map<string, ArtistProfileCacheEntry>();

export class MusicProviderError extends Error {
  code: MusicApiErrorCode;
  status: number;

  constructor(code: MusicApiErrorCode, message: string, status = 503) {
    super(message);
    this.code = code;
    this.name = "MusicProviderError";
    this.status = status;
  }
}

function getCached(key: string): MusicApiResponse | null {
  const entry = cache.get(key);
  if (!entry || entry.expiresAt < Date.now()) {
    cache.delete(key);
    return null;
  }

  return {
    source: "cache",
    tracks: entry.tracks
  };
}

function setCached(key: string, tracks: NormalizedTrack[]) {
  cache.set(key, {
    expiresAt: Date.now() + CACHE_TTL,
    tracks
  });
}

function getCachedArtistProfile(key: string): ArtistProfile | null {
  const entry = artistProfileCache.get(key);
  if (!entry || entry.expiresAt < Date.now()) {
    artistProfileCache.delete(key);
    return null;
  }

  return entry.profile;
}

function setCachedArtistProfile(key: string, profile: ArtistProfile) {
  artistProfileCache.set(key, {
    expiresAt: Date.now() + CACHE_TTL,
    profile
  });
}

async function fetchJson<T>(url: string): Promise<T> {
  try {
    const response = await fetch(url, {
      next: {
        revalidate: 900
      },
      headers: {
        Accept: "application/json",
        "User-Agent": "MeloClash/3.0"
      },
      signal: typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(9000) : undefined
    });

    if (!response.ok) {
      throw new MusicProviderError("API_UNAVAILABLE", "Le fournisseur musical ne repond pas correctement.", response.status);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof MusicProviderError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new MusicProviderError("TIMEOUT", "Le fournisseur musical a mis trop de temps a repondre.", 504);
    }

    throw new MusicProviderError("NETWORK_ERROR", "Impossible de joindre le fournisseur musical.", 503);
  }
}

function normalizeDeezerTrack(track: DeezerTrack): NormalizedTrack | null {
  if (!track.preview || !track.title || !track.artist?.name) {
    return null;
  }

  return {
    id: `deezer:${track.id}`,
    title: track.title,
    artist: track.artist.name,
    artistImage: track.artist.picture_big ?? track.artist.picture_medium ?? track.artist.picture_xl ?? "",
    album: track.album?.title ?? "Single",
    cover: track.album?.cover_xl ?? track.album?.cover_big ?? track.album?.cover_medium ?? "",
    previewUrl: track.preview,
    source: "deezer",
    duration: track.duration ?? 30
  };
}

function normalizeITunesTrack(track: ITunesTrack): NormalizedTrack | null {
  if (!track.previewUrl || !track.trackName || !track.artistName || !track.trackId) {
    return null;
  }

  return {
    id: `itunes:${track.trackId}`,
    title: track.trackName,
    artist: track.artistName,
    album: track.collectionName ?? "Single",
    cover: (track.artworkUrl100 ?? "").replace("100x100bb", "600x600bb"),
    previewUrl: track.previewUrl,
    source: "itunes",
    duration: Math.round((track.trackTimeMillis ?? 30000) / 1000)
  };
}

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function normalizeDeezerArtist(artist: DeezerArtist): ArtistProfile | null {
  const imageUrl = artist.picture_big ?? artist.picture_medium ?? artist.picture_xl ?? artist.picture ?? "";
  if (!artist.name || !imageUrl) {
    return null;
  }

  return {
    name: artist.name,
    imageUrl,
    source: "deezer"
  };
}

function dedupeTracks(tracks: NormalizedTrack[]) {
  const seen = new Set<string>();

  return tracks.filter((track) => {
    const key = `${track.title.toLowerCase()}::${track.artist.toLowerCase()}`;
    if (!track.previewUrl || seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

async function searchDeezer(query: string, limit = 25) {
  const url = `https://api.deezer.com/search?q=${encodeURIComponent(query)}&limit=${limit}`;
  const data = await fetchJson<{ data?: DeezerTrack[] }>(url);
  return (data?.data ?? []).map(normalizeDeezerTrack).filter(Boolean) as NormalizedTrack[];
}

async function searchITunes(query: string, limit = 25) {
  const url = new URL("https://itunes.apple.com/search");
  url.searchParams.set("term", query);
  url.searchParams.set("media", "music");
  url.searchParams.set("entity", "song");
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("country", "FR");
  url.searchParams.set("lang", "fr_fr");

  const data = await fetchJson<{ results?: ITunesTrack[] }>(url.toString());
  return (data?.results ?? []).map(normalizeITunesTrack).filter(Boolean) as NormalizedTrack[];
}

async function searchDeezerArtistProfile(artistName: string) {
  const url = `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistName)}&limit=8`;
  const data = await fetchJson<{ data?: DeezerArtist[] }>(url);
  const profiles = (data?.data ?? []).map(normalizeDeezerArtist).filter(Boolean) as ArtistProfile[];
  const normalizedQuery = normalizeName(artistName);

  return (
    profiles.find((profile) => normalizeName(profile.name) === normalizedQuery) ??
    profiles.find(
      (profile) => normalizeName(profile.name).includes(normalizedQuery) || normalizedQuery.includes(normalizeName(profile.name))
    ) ??
    profiles[0] ??
    null
  );
}

async function safeProviderCall(loader: () => Promise<NormalizedTrack[]>) {
  try {
    return {
      error: null,
      tracks: await loader()
    };
  } catch (error) {
    return {
      error: error instanceof MusicProviderError ? error : new MusicProviderError("NETWORK_ERROR", "Service musical indisponible."),
      tracks: []
    };
  }
}

async function runCached(key: string, loader: () => Promise<NormalizedTrack[]>): Promise<MusicApiResponse> {
  const cached = getCached(key);
  if (cached) {
    return cached;
  }

  const tracks = dedupeTracks(await loader());
  setCached(key, tracks);

  return {
    source: "live",
    tracks
  };
}

export async function serverSearchTracks(query: string): Promise<MusicApiResponse> {
  return runCached(`search:${query.toLowerCase()}`, async () => {
    const deezer = await safeProviderCall(() => searchDeezer(query, 30));
    if (deezer.tracks.length >= 10) {
      return deezer.tracks;
    }

    const itunes = await safeProviderCall(() => searchITunes(query, 30));
    const tracks = [...deezer.tracks, ...itunes.tracks];
    if (!tracks.length && deezer.error && itunes.error) {
      throw itunes.error;
    }
    return tracks;
  });
}

export async function serverSearchArtistTracks(artistName: string): Promise<MusicApiResponse> {
  return runCached(`artist:${artistName.toLowerCase()}`, async () => {
    const deezer = await safeProviderCall(() => searchDeezer(`artist:"${artistName}"`, 40));
    const strictDeezer = deezer.tracks.filter((track) => track.artist.toLowerCase().includes(artistName.toLowerCase()));
    const itunes = strictDeezer.length < 10 ? await safeProviderCall(() => searchITunes(artistName, 35)) : { error: null, tracks: [] };
    const strictITunes = itunes.tracks.filter((track) => track.artist.toLowerCase().includes(artistName.toLowerCase()));
    const strictMatches = [...strictDeezer, ...strictITunes];

    if (strictMatches.length >= 4) {
      return strictMatches;
    }

    const tracks = [...strictMatches, ...deezer.tracks, ...itunes.tracks];
    if (!tracks.length && deezer.error && itunes.error) {
      throw itunes.error;
    }
    return tracks;
  });
}

export async function serverGetArtistProfile(artistName: string): Promise<ArtistProfile> {
  const key = `artist-profile:${artistName.toLowerCase()}`;
  const cached = getCachedArtistProfile(key);
  if (cached) {
    return cached;
  }

  const profile = await searchDeezerArtistProfile(artistName);
  if (!profile) {
    throw new MusicProviderError("EMPTY_RESULT", "Aucune vraie photo artiste disponible.", 404);
  }

  setCachedArtistProfile(key, profile);
  return profile;
}

export async function serverGetRandomTracksByGenre(genre: string): Promise<MusicApiResponse> {
  return runCached(`genre:${genre.toLowerCase()}`, async () => {
    const genreEntry = popularGenres.find(
      (entry) => entry.slug === genre.toLowerCase() || entry.name.toLowerCase() === genre.toLowerCase()
    );
    const deezerFromChart = genreEntry
      ? await safeProviderCall(async () => {
          const data = await fetchJson<{ data?: DeezerTrack[] }>(`https://api.deezer.com/chart/${genreEntry.deezerId}/tracks?limit=50`);
          return (data?.data ?? []).map(normalizeDeezerTrack).filter(Boolean) as NormalizedTrack[];
        })
      : { error: null, tracks: [] };

    const chartTracks = deezerFromChart.tracks;
    const searchTracks = chartTracks.length < 10 ? await safeProviderCall(() => searchDeezer(`${genre} hits`, 35)) : { error: null, tracks: [] };
    const itunes = chartTracks.length + searchTracks.tracks.length < 10 ? await safeProviderCall(() => searchITunes(`${genre} hits`, 35)) : { error: null, tracks: [] };

    const tracks = shuffle([...chartTracks, ...searchTracks.tracks, ...itunes.tracks]);
    if (!tracks.length && deezerFromChart.error && searchTracks.error && itunes.error) {
      throw itunes.error;
    }
    return tracks;
  });
}

export async function serverGetTrackPreview(trackId: string): Promise<MusicApiResponse> {
  return runCached(`preview:${trackId}`, async () => {
    const [source, id] = trackId.split(":");

    if (source === "deezer") {
      const data = await fetchJson<DeezerTrack>(`https://api.deezer.com/track/${encodeURIComponent(id)}`);
      const track = normalizeDeezerTrack(data);
      return track ? [track] : [];
    }

    if (source === "itunes") {
      const url = new URL("https://itunes.apple.com/lookup");
      url.searchParams.set("id", id);
      url.searchParams.set("entity", "song");
      url.searchParams.set("country", "FR");
      const data = await fetchJson<{ results?: ITunesTrack[] }>(url.toString());
      return (data?.results ?? []).map(normalizeITunesTrack).filter(Boolean) as NormalizedTrack[];
    }

    return [];
  });
}
