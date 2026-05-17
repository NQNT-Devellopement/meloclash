import type { NormalizedTrack } from "@/types/music";

const ARTIST_IMAGE_CACHE_KEY = "meloclash:artist-images:v2";

function cacheKey(name: string) {
  return name.trim().toLowerCase();
}

function readImageCache(): Record<string, string> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(ARTIST_IMAGE_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function readCachedArtistImage(name: string) {
  return readImageCache()[cacheKey(name)] ?? "";
}

export function writeCachedArtistImage(name: string, imageUrl: string) {
  if (typeof window === "undefined" || !imageUrl) {
    return;
  }

  try {
    const cache = readImageCache();
    cache[cacheKey(name)] = imageUrl;
    window.localStorage.setItem(ARTIST_IMAGE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // localStorage can be unavailable in private mode; image rendering should still work.
  }
}

export function getBestArtistImageFromTracks(tracks: NormalizedTrack[], artistName?: string) {
  const normalizedArtist = artistName?.trim().toLowerCase();
  const matchingTrack = normalizedArtist
    ? tracks.find(
        (track) =>
          track.artistImage &&
          (track.artist.toLowerCase().includes(normalizedArtist) || normalizedArtist.includes(track.artist.toLowerCase()))
      )
    : undefined;

  return matchingTrack?.artistImage ?? tracks.find((track) => track.artistImage)?.artistImage ?? "";
}
