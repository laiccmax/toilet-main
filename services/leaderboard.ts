import { LeaderboardEntry, PlayerAppearance } from '../types';

const STORAGE_KEY = 'bro_code_leaderboard_v2'; // Bump version to handle schema change

export const getLeaderboard = (): LeaderboardEntry[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const saveScore = (name: string, score: number, world: string, appearance: PlayerAppearance): LeaderboardEntry[] => {
  const currentBoard = getLeaderboard();
  const newEntry: LeaderboardEntry = {
    name: name.trim() || 'Unknown Bro',
    score,
    world,
    timestamp: Date.now(),
    appearance: appearance || { head: 0, body: 0, legs: 0 } // Fallback
  };

  const newBoard = [...currentBoard, newEntry]
    .sort((a, b) => b.score - a.score) // Sort Descending
    .slice(0, 10); // Keep top 10

  localStorage.setItem(STORAGE_KEY, JSON.stringify(newBoard));
  return newBoard;
};
