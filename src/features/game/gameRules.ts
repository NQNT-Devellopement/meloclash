import { popularGenres } from "@/data/site";
import type { GameDifficulty, GameMode, NormalizedTrack } from "@/types/music";
import { DEFAULT_LIVES, QUESTION_COUNT, type GameChoice, type GameQuestion, type GameStats } from "@/features/game/types";

export type ModeRules = {
  globalSeconds?: number;
  label: string;
  lives: number;
  questionCount: number;
  questionSeconds: number;
  scoreHint: string;
  summary: string;
};

export const difficultyMultiplier: Record<GameDifficulty, number> = {
  easy: 0.85,
  medium: 1,
  hard: 1.18,
  expert: 1.35
};

export const modeMultiplier: Record<GameMode, number> = {
  artist: 1.05,
  chrono: 1.3,
  decade: 1,
  genre: 1,
  perfect: 1.18,
  quick: 1,
  survival: 1.22,
  training: 0.65
};

const modeRules: Record<GameMode, ModeRules> = {
  artist: {
    label: "Artiste",
    lives: DEFAULT_LIVES,
    questionCount: QUESTION_COUNT,
    questionSeconds: 30,
    scoreHint: "Bonus précision et connaissance de l'artiste.",
    summary: "10 questions autour d'un artiste, avec distracteurs proches si assez de titres sont disponibles."
  },
  chrono: {
    globalSeconds: 90,
    label: "Chrono",
    lives: DEFAULT_LIVES,
    questionCount: QUESTION_COUNT,
    questionSeconds: 14,
    scoreHint: "Bonus vitesse renforce, rythme plus rapide.",
    summary: "Temps global limité : le score récompense les réponses rapides et les enchaînements propres."
  },
  decade: {
    label: "Decennie",
    lives: DEFAULT_LIVES,
    questionCount: QUESTION_COUNT,
    questionSeconds: 30,
    scoreHint: "Bonus standard, catalogue cible par periode.",
    summary: "Une recherche API cible une decennie pour varier les souvenirs et les styles."
  },
  genre: {
    label: "Genre",
    lives: DEFAULT_LIVES,
    questionCount: QUESTION_COUNT,
    questionSeconds: 30,
    scoreHint: "Bonus standard, propositions du meme univers musical.",
    summary: "Une partie construite autour d'un genre pour jouer une ambiance precise."
  },
  perfect: {
    label: "Sans faute",
    lives: 1,
    questionCount: QUESTION_COUNT,
    questionSeconds: 30,
    scoreHint: "Une erreur arrete la serie, bonus perfect en fin de partie.",
    summary: "Objectif propreté : gardez la précision, une erreur met fin à la partie."
  },
  quick: {
    label: "Rapide",
    lives: DEFAULT_LIVES,
    questionCount: QUESTION_COUNT,
    questionSeconds: 30,
    scoreHint: "Scoring équilibré entre vitesse, combo et précision.",
    summary: "10 questions classiques, playlist API générée automatiquement."
  },
  survival: {
    label: "Survie",
    lives: 3,
    questionCount: QUESTION_COUNT,
    questionSeconds: 28,
    scoreHint: "3 vies, gros bonus combo, tension a chaque erreur.",
    summary: "Trois vies seulement : chaque mauvaise réponse retire une vie."
  },
  training: {
    label: "Entraînement",
    lives: DEFAULT_LIVES,
    questionCount: QUESTION_COUNT,
    questionSeconds: 45,
    scoreHint: "Pas de pression : score secondaire, reveal plus confortable.",
    summary: "Mode pedagogique avec plus de temps et une penalite reduite."
  }
};

export function getModeRules(mode: GameMode) {
  return modeRules[mode] ?? modeRules.quick;
}

export function getModeName(mode: GameMode) {
  return getModeRules(mode).label;
}

export function getQuestionSeconds(mode: GameMode) {
  return getModeRules(mode).questionSeconds;
}

export function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

export function answerLabel(track: NormalizedTrack) {
  return `${track.title} - ${track.artist}`;
}

export function uniqueTracks(tracks: NormalizedTrack[]) {
  const seen = new Set<string>();
  return tracks.filter((track) => {
    const key = answerLabel(track).toLowerCase();
    if (!track.previewUrl || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function uniqueCandidates(tracks: NormalizedTrack[]) {
  const seen = new Set<string>();

  return tracks.filter((track) => {
    const key = answerLabel(track).toLowerCase();
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function getDistractors(pool: NormalizedTrack[], track: NormalizedTrack, difficulty: GameDifficulty) {
  const different = pool.filter((item) => item.id !== track.id && answerLabel(item) !== answerLabel(track));
  const sameArtist = different.filter((item) => item.artist.toLowerCase() === track.artist.toLowerCase());
  const sameAlbum = different.filter((item) => item.album.toLowerCase() === track.album.toLowerCase());
  const differentArtists = different.filter((item) => item.artist.toLowerCase() !== track.artist.toLowerCase());

  if (difficulty === "easy") {
    return shuffle(differentArtists.length >= 3 ? differentArtists : different).slice(0, 3);
  }

  if (difficulty === "hard") {
    return shuffle(uniqueCandidates([...sameArtist, ...different])).slice(0, 3);
  }

  if (difficulty === "expert") {
    return shuffle(uniqueCandidates([...sameAlbum, ...sameArtist, ...different])).slice(0, 3);
  }

  return shuffle(uniqueCandidates([...sameArtist.slice(0, 2), ...different])).slice(0, 3);
}

export function buildQuestions(tracks: NormalizedTrack[], difficulty: GameDifficulty, mode: GameMode = "quick") {
  const pool = shuffle(uniqueTracks(tracks));
  const rules = getModeRules(mode);
  const questions: GameQuestion[] = [];

  for (const track of pool) {
    const correct = answerLabel(track);
    const distractors = getDistractors(pool, track, difficulty);

    if (distractors.length < 3) {
      continue;
    }

    const uniqueChoices = uniqueCandidates([track, ...distractors]);

    if (uniqueChoices.length < 4) {
      continue;
    }

    const choices: GameChoice[] = shuffle(uniqueChoices).map((choiceTrack) => ({
      label: answerLabel(choiceTrack),
      track: choiceTrack
    }));

    questions.push({
      choices,
      correct,
      track
    });

    if (questions.length >= rules.questionCount) {
      break;
    }
  }

  return questions;
}

export function createInitialStats(mode: GameMode = "quick"): GameStats {
  return {
    combo: 0,
    correct: 0,
    lastBreakdown: null,
    lastPoints: null,
    livesLeft: getModeRules(mode).lives,
    maxCombo: 0,
    mistakes: [],
    rounds: [],
    score: 0,
    times: []
  };
}

export function getRandomSeedGenre() {
  return shuffle(popularGenres)[0] ?? popularGenres[0];
}
