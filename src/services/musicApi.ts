import type { ArtistProfile, MusicApiResponse, NormalizedTrack } from "@/types/music";

export type MusicApiErrorCode = "API_UNAVAILABLE" | "EMPTY_RESULT" | "NETWORK_ERROR" | "NO_PREVIEW" | "TIMEOUT";

export class MusicApiError extends Error {
  code: MusicApiErrorCode;

  constructor(code: MusicApiErrorCode, message: string) {
    super(message);
    this.code = code;
    this.name = "MusicApiError";
  }
}

type MusicRequestOptions = {
  signal?: AbortSignal;
};

type ClientCacheEntry = {
  expiresAt: number;
  response: MusicApiResponse;
};

type ClientProfileCacheEntry = {
  expiresAt: number;
  profile: ArtistProfile;
};

const CLIENT_CACHE_TTL = 1000 * 60 * 5;
const clientCache = new Map<string, ClientCacheEntry>();
const clientProfileCache = new Map<string, ClientProfileCacheEntry>();

function getCached(path: string) {
  const cached = clientCache.get(path);
  if (!cached || cached.expiresAt < Date.now()) {
    clientCache.delete(path);
    return null;
  }
  return cached.response;
}

function setCached(path: string, response: MusicApiResponse) {
  clientCache.set(path, {
    expiresAt: Date.now() + CLIENT_CACHE_TTL,
    response
  });
}

function getCachedProfile(path: string) {
  const cached = clientProfileCache.get(path);
  if (!cached || cached.expiresAt < Date.now()) {
    clientProfileCache.delete(path);
    return null;
  }
  return cached.profile;
}

function setCachedProfile(path: string, profile: ArtistProfile) {
  clientProfileCache.set(path, {
    expiresAt: Date.now() + CLIENT_CACHE_TTL,
    profile
  });
}

function createRequestSignal(signal?: AbortSignal) {
  const timeoutSignal =
    typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(9000) : undefined;

  if (!signal) {
    return timeoutSignal;
  }

  if (typeof AbortSignal !== "undefined" && "any" in AbortSignal && timeoutSignal) {
    return AbortSignal.any([signal, timeoutSignal]);
  }

  return signal;
}

async function requestMusic(path: string, options: MusicRequestOptions = {}): Promise<MusicApiResponse> {
  const cached = getCached(path);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(path, {
      headers: {
        Accept: "application/json"
      },
      signal: createRequestSignal(options.signal)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new MusicApiError(
        (error?.code as MusicApiErrorCode | undefined) ?? "API_UNAVAILABLE",
        error?.message ?? "Le service musical est momentanement indisponible."
      );
    }

    const data = (await response.json()) as MusicApiResponse;
    const nextResponse = {
      source: data.source ?? "live",
      tracks: dedupeTracks(data.tracks ?? [])
    };

    setCached(path, nextResponse);
    return nextResponse;
  } catch (error) {
    if (error instanceof MusicApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new MusicApiError("TIMEOUT", "Le service musical met trop de temps a repondre.");
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new MusicApiError(options.signal?.aborted ? "NETWORK_ERROR" : "TIMEOUT", "La requete musicale a ete interrompue.");
    }

    throw new MusicApiError("NETWORK_ERROR", "Impossible de joindre le service musical.");
  }
}

async function requestArtistProfile(path: string, options: MusicRequestOptions = {}): Promise<ArtistProfile> {
  const cached = getCachedProfile(path);
  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(path, {
      headers: {
        Accept: "application/json"
      },
      signal: createRequestSignal(options.signal)
    });

    if (!response.ok) {
      const error = await response.json().catch(() => null);
      throw new MusicApiError(
        (error?.code as MusicApiErrorCode | undefined) ?? "API_UNAVAILABLE",
        error?.message ?? "La photo artiste est momentanement indisponible."
      );
    }

    const data = (await response.json()) as { profile?: ArtistProfile };
    if (!data.profile?.imageUrl) {
      throw new MusicApiError("EMPTY_RESULT", "Aucune vraie photo artiste disponible.");
    }

    setCachedProfile(path, data.profile);
    return data.profile;
  } catch (error) {
    if (error instanceof MusicApiError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new MusicApiError("TIMEOUT", "La recherche de photo artiste met trop de temps a repondre.");
    }

    throw new MusicApiError("NETWORK_ERROR", "Impossible de récupérer la photo artiste.");
  }
}

function ensureTracks(data: MusicApiResponse) {
  return {
    source: data.source,
    tracks: data.tracks
  };
}

export async function searchTracks(query: string, options?: MusicRequestOptions): Promise<NormalizedTrack[]> {
  if (!query.trim()) {
    return [];
  }

  const data = ensureTracks(await requestMusic(`/api/music/search?q=${encodeURIComponent(query.trim())}`, options));
  if (!data.tracks.length) {
    throw new MusicApiError("EMPTY_RESULT", "Aucun titre jouable trouve pour cette recherche.");
  }
  return data.tracks;
}

export async function searchArtistTracks(artistName: string, options?: MusicRequestOptions): Promise<NormalizedTrack[]> {
  if (!artistName.trim()) {
    return [];
  }

  const data = ensureTracks(await requestMusic(`/api/music/artist?artist=${encodeURIComponent(artistName.trim())}`, options));
  if (!data.tracks.length) {
    throw new MusicApiError("EMPTY_RESULT", "Aucun extrait jouable trouve pour cet artiste.");
  }
  return data.tracks;
}

export async function getArtistProfile(artistName: string, options?: MusicRequestOptions): Promise<ArtistProfile> {
  if (!artistName.trim()) {
    throw new MusicApiError("EMPTY_RESULT", "Nom d'artiste manquant.");
  }

  return requestArtistProfile(`/api/music/artist-profile?artist=${encodeURIComponent(artistName.trim())}`, options);
}

export async function getRandomTracksByGenre(genre: string, options?: MusicRequestOptions): Promise<NormalizedTrack[]> {
  if (!genre.trim()) {
    return [];
  }

  const data = ensureTracks(await requestMusic(`/api/music/genre?genre=${encodeURIComponent(genre.trim())}`, options));
  if (!data.tracks.length) {
    throw new MusicApiError("EMPTY_RESULT", "Aucune preview disponible pour ce genre.");
  }
  return data.tracks;
}

export async function getTrackPreview(trackId: string, options?: MusicRequestOptions): Promise<string | null> {
  if (!trackId.trim()) {
    return null;
  }

  const data = await requestMusic(`/api/music/preview?id=${encodeURIComponent(trackId.trim())}`, options);
  const preview = data.tracks[0]?.previewUrl ?? null;
  if (!preview) {
    throw new MusicApiError("NO_PREVIEW", "Aucune preview audio n'est disponible pour ce titre.");
  }
  return preview;
}

export function dedupeTracks(tracks: NormalizedTrack[]): NormalizedTrack[] {
  const seen = new Set<string>();

  return tracks.filter((track) => {
    if (!track.previewUrl || !track.title || !track.artist) {
      return false;
    }

    const key = `${track.title.toLowerCase()}::${track.artist.toLowerCase()}`;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}
