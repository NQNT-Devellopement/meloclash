# MeloClash

MeloClash is a Next.js blind-test music platform using legal 30-second previews only. It searches public music metadata and preview URLs through Deezer first, then iTunes Search API as fallback.

## Features

- Online music blind test with artist, genre, quick, survival and chrono modes.
- Preview-only audio playback with custom player, volume control and replay.
- Artist cards with real artist images when available.
- Score, combo, local history and result sharing.
- Responsive Apple/Liquid Glass inspired UI.
- Local multiplayer/lobby interface prepared for future backend wiring.

## Tech Stack

- Next.js App Router
- React 19
- TypeScript
- CSS design system in `app/globals.css` and `app/meloclash-apple.css`
- Public Deezer and iTunes preview APIs

## Getting Started

Install dependencies:

```bash
pnpm install
```

Start the development server:

```bash
pnpm dev
```

Open:

```text
http://localhost:3000/fr/home
```

## Quality Commands

```bash
pnpm typecheck
pnpm test:contracts
pnpm build
pnpm test:smoke
```

## Music API Rules

- Only preview URLs are used.
- Full songs are never downloaded, stored or streamed.
- Deezer is the primary source.
- iTunes Search API is used as fallback.
- Tracks without usable previews are ignored.

## Main Routes

- `/fr/home`
- `/fr/recherche`
- `/fr/artistes`
- `/fr/jeu`
- `/fr/genres`
- `/fr/multijoueur`
- `/fr/classement`
- `/fr/premium`
- `/fr/resultats`

## Deployment

The project is ready for Vercel or any platform that supports Next.js.

No private API key is required for the current preview-only music flow.
