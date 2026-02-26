
export type OccupantType = 'NORMAL' | 'HOMELESS' | 'DRUNK' | 'MESSY';

export interface LevelConfig {
  id: number;
  totalUrinals: number;
  occupiedIndices: number[]; // Keep for easy checking
  occupants: Record<number, OccupantType>; // Map index to specific type
  description?: string;
  entranceSide: 'left' | 'right';
}

export interface Feedback {
  isCorrect: boolean;
  message: string;
  reason: string;
}

export enum GameState {
  START = 'START', // Character Creation Screen
  PLAYING = 'PLAYING',
  LEVEL_RESULT = 'LEVEL_RESULT',
  GAME_OVER = 'GAME_OVER', // New state for inputting name
  LEADERBOARD = 'LEADERBOARD', // New state for viewing scores
  VICTORY = 'VICTORY'
}

export interface UrinalData {
  index: number;
  isOccupied: boolean;
  occupantType?: OccupantType;
  isUserSelected: boolean;
  isOptimal: boolean;
}

export interface PlayerAppearance {
  head: number; // Index for options
  body: number;
  legs: number;
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  world: string;
  timestamp: number;
  appearance: PlayerAppearance;
}

export interface ThemeConfig {
  id: string; // 'tw' | 'us' | 'jp' | 'af' | 'eg'
  name: string;
  // CSS Classes or Values
  bgGradient: string; 
  bgPattern?: string; // Inline CSS for complex patterns
  wallColor: string;
  floorColor: string;
  urinalColor: string;
  accentColor: string;
  textColor: string;
}
