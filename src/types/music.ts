export type MusicSource = "deezer" | "itunes";

export type NormalizedTrack = {
  id: string;
  title: string;
  artist: string;
  artistImage?: string;
  album: string;
  cover: string;
  previewUrl: string;
  source: MusicSource;
  duration: number;
};

export type ArtistProfile = {
  name: string;
  imageUrl: string;
  source: "deezer";
};

export type MusicApiResponse = {
  tracks: NormalizedTrack[];
  source: "cache" | "live";
};

export type GameMode = "quick" | "artist" | "genre" | "decade" | "survival" | "chrono" | "perfect" | "training";

export type GameDifficulty = "easy" | "medium" | "hard" | "expert";

export type PlayedRound = {
  question: number;
  track: NormalizedTrack;
  correctAnswer: string;
  selectedAnswer: string;
  isCorrect: boolean;
  elapsedTime: number;
  points: number;
  breakdown?: ScoreBreakdown;
};

export type GameMistake = {
  question: number;
  expected: string;
  selected: string;
  track: NormalizedTrack;
};

export type ScoreBreakdown = {
  base: number;
  comboBonus: number;
  difficultyMultiplier: number;
  modeMultiplier: number;
  speedBonus: number;
  total: number;
};

export type GameResult = {
  id: string;
  date: string;
  mode: GameMode;
  label: string;
  playerName?: string;
  difficulty?: GameDifficulty;
  score: number;
  correct: number;
  total: number;
  averageTime: number;
  accuracy?: number;
  livesLeft?: number;
  maxCombo?: number;
  modeSummary?: string;
  perfectBonus?: number;
  mistakes: GameMistake[];
  rounds?: PlayedRound[];
};
