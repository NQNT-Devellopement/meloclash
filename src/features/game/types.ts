import type { GameMistake, GameMode, GameDifficulty, GameResult, NormalizedTrack, PlayedRound, ScoreBreakdown } from "@/types/music";

export type GameChoice = {
  label: string;
  track: NormalizedTrack;
};

export type GameQuestion = {
  choices: GameChoice[];
  correct: string;
  track: NormalizedTrack;
};

export type GamePhase = "setup" | "loading" | "playing" | "finished" | "error";

export type StartConfig = {
  artist?: string;
  decade?: string;
  difficulty?: GameDifficulty;
  genre?: string;
  mode?: GameMode;
};

export type GameStats = {
  combo: number;
  correct: number;
  lastBreakdown: ScoreBreakdown | null;
  lastPoints: number | null;
  livesLeft: number;
  maxCombo: number;
  mistakes: GameMistake[];
  rounds: PlayedRound[];
  score: number;
  times: number[];
};

export type GameSessionSnapshot = {
  currentIndex: number;
  difficulty: GameDifficulty;
  mode: GameMode;
  modeLabel: string;
  questionSeconds: number;
  questions: GameQuestion[];
  result: GameResult | null;
  stats: GameStats;
};

export const QUESTION_COUNT = 10;
export const TIMEOUT_ANSWER = "__timeout";
export const DEFAULT_LIVES = 3;
