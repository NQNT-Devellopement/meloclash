const baseUrl = process.env.MELOCLASH_BASE_URL ?? "http://127.0.0.1:3000";

async function assertRoute(path, expectedStatus = 200) {
  const response = await fetch(`${baseUrl}${path}`);
  if (response.status !== expectedStatus) {
    throw new Error(`${path} expected ${expectedStatus}, got ${response.status}`);
  }
  return response;
}

async function assertJson(path, predicate, label) {
  const response = await assertRoute(path);
  const data = await response.json();
  if (!predicate(data)) {
    throw new Error(`${label} failed for ${path}`);
  }
  return data;
}

await assertRoute("/fr/home");
await assertRoute("/fr/jeu?mode=quick");
await assertRoute("/fr/resultats");

await assertJson(
  "/api/music/artist?artist=Daft%20Punk",
  (data) => Array.isArray(data.tracks) && data.tracks.some((track) => track.previewUrl && track.title && track.artist),
  "artist preview search"
);

const missingPreview = await fetch(`${baseUrl}/api/music/preview?id=deezer%3A0`);
if (![200, 404, 503].includes(missingPreview.status)) {
  throw new Error(`/api/music/preview missing preview expected empty/404/provider error, got ${missingPreview.status}`);
}
if (missingPreview.status === 200) {
  const data = await missingPreview.json();
  if (Array.isArray(data.tracks) && data.tracks.some((track) => track.previewUrl)) {
    throw new Error("/api/music/preview missing preview returned a playable preview unexpectedly");
  }
}

const missingQuery = await fetch(`${baseUrl}/api/music/search`);
if (missingQuery.status !== 400) {
  throw new Error(`/api/music/search without query expected 400, got ${missingQuery.status}`);
}

console.log("MeloClash smoke tests passed");
