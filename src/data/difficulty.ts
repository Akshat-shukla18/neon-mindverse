export type Difficulty = 'easy' | 'medium' | 'hard';

export interface DifficultyConfig {
  title: string;
  tagline: string;
  seconds: number;
  attempts: number;
  hintCost: number;
  multiplier: number;
  color: string;
}

export const DIFFICULTY: Record<Difficulty, DifficultyConfig> = {
  easy: {
    title: 'Rookie Explorer',
    tagline: 'Relaxed pace & free hints',
    seconds: 60,
    attempts: 5,
    hintCost: 0,
    multiplier: 1,
    color: '#00F5FF',
  },
  medium: {
    title: 'Mind Hacker',
    tagline: 'Balanced speed & challenge',
    seconds: 40,
    attempts: 3,
    hintCost: 25,
    multiplier: 1.5,
    color: '#9D00FF',
  },
  hard: {
    title: 'Brain Destroyer',
    tagline: 'Extreme speed & max XP',
    seconds: 25,
    attempts: 2,
    hintCost: 50,
    multiplier: 2.2,
    color: '#FF2E93',
  },
};
