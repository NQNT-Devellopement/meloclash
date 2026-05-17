import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

const audioManager = read("src/providers/AudioManagerProvider.tsx");
for (const method of ["play", "pause", "stop", "mute", "unmute", "setVolume", "replay", "seek"]) {
  assert.match(audioManager, new RegExp(`${method}:`), `AudioManager should expose ${method}`);
}

const player = read("src/components/AudioPreviewPlayer.tsx");
assert.match(player, /useAudioManager/, "AudioPreviewPlayer should use the global audio manager");
assert.match(player, /onError=\{handleAudioError\}/, "AudioPreviewPlayer should handle audio errors");

const musicApi = read("src/services/musicApi.ts");
assert.match(musicApi, /signal\?: AbortSignal/, "music API should accept AbortSignal");
assert.match(musicApi, /CLIENT_CACHE_TTL/, "music API should keep a client cache");
assert.match(musicApi, /MusicApiErrorCode/, "music API should expose typed error codes");

const navbar = read("src/components/navigation/Navbar.tsx");
const menu = read("src/components/navigation/MobileMenu.tsx");
assert.match(navbar, /aria-controls="mobile-menu"/, "mobile navbar should wire aria-controls");
assert.match(menu, /event.key !== "Tab"/, "mobile menu should trap focus with Tab handling");

const css = read("app/globals.css");
assert.doesNotMatch(css, /transition:\s*width/, "progress animations should not animate width");

console.log("MeloClash contract tests passed");
