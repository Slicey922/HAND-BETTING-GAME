import type { LeaderboardEntry } from "./types";

const SCORES_KEY = "mahjong-hand-betting-scores";
const DEFAULT_PLAYER_NAME = "Player";

const normalizeName = (name: string): string => {
  const trimmed = name.trim();
  return trimmed.length > 0 ? trimmed : DEFAULT_PLAYER_NAME;
};

const isLeaderboardEntry = (value: unknown): value is LeaderboardEntry => {
  if (!value || typeof value !== "object") return false;
  const entry = value as Partial<LeaderboardEntry>;
  return typeof entry.name === "string" && typeof entry.score === "number";
};

export const loadTopScores = (): LeaderboardEntry[] => {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isLeaderboardEntry)
      .map((entry) => ({ name: normalizeName(entry.name), score: entry.score }))
      .slice(0, 5);
  } catch {
    return [];
  }
};

export const saveScore = (name: string, score: number): LeaderboardEntry[] => {
  const scores = [...loadTopScores(), { name: normalizeName(name), score }]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
  return scores;
};
