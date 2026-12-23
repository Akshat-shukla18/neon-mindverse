import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Difficulty } from '../data/difficulty';
import { GAMES, type GameId, getRankTitle } from '../data/games';
import { BG_MODES, type BgMode, PALETTES } from '../data/themes';
import { setSoundEnabled, sfx } from '../engine/sound';

export interface GameStats {
  bestScore: number;
  plays: number;
  wins: number;
}

export interface ToastItem {
  id: string;
  title: string;
  subtitle: string;
  accent: string;
}

interface PlayerState {
  nick: string;
  difficulty: Difficulty;
  xp: number;
  coins: number;
  levelsWon: number;
  best: number;
  soundOn: boolean;
  bgMode: BgMode;
  autoCycleBg: boolean;
  paletteIndex: number;
  reducedFx: boolean;
  games: Record<GameId, GameStats>;
  achievements: string[];
  toasts: ToastItem[];
  setup: (nick: string, difficulty: Difficulty) => void;
  toggleSound: () => void;
  setBgMode: (mode: BgMode) => void;
  cycleBgMode: () => void;
  shiftPalette: () => void;
  toggleAutoCycleBg: () => void;
  toggleReducedFx: () => void;
  reward: (xp: number, coins?: number, wonLevel?: boolean) => void;
  recordGame: (gameId: GameId, score: number, won: boolean) => void;
  unlockAchievement: (id: string, title: string, desc: string) => void;
  dismissToast: (id: string) => void;
}

const emptyGames = (): Record<GameId, GameStats> =>
  GAMES.reduce((acc, g) => {
    acc[g.id] = { bestScore: 0, plays: 0, wins: 0 };
    return acc;
  }, {} as Record<GameId, GameStats>);

const GAME_WIN_ACHIEVEMENTS: Partial<Record<GameId, { id: string; title: string; desc: string }>> = {
  'riddle-quest': { id: 'treasure_hunter', title: 'Treasure Hunter', desc: 'Opened the Riddle Quest chest!' },
  'mind-maze': { id: 'maze_runner', title: 'Maze Runner', desc: 'Escaped Mind Maze!' },
  'memory-rush': { id: 'memory_ace', title: 'Memory Ace', desc: 'Conquered Memory Rush!' },
  'pattern-breaker': { id: 'pattern_pro', title: 'Pattern Pro', desc: 'Mastered Pattern Breaker!' },
  'cipher-lab': { id: 'cipher_breaker', title: 'Cipher Breaker', desc: 'Decrypted Cipher Lab!' },
  'number-ninja': { id: 'number_ninja', title: 'Number Ninja', desc: 'Mastered Number Ninja!' },
  'word-wizard': { id: 'word_smith', title: 'Word Wizard', desc: 'Conquered Word Wizard!' },
  'logic-lock': { id: 'logic_lord', title: 'Logic Master', desc: 'Cracked Logic Lock!' },
};

const enqueueToast = (toasts: ToastItem[], item: Omit<ToastItem, 'id'>): ToastItem[] => [
  ...toasts.slice(-2),
  { ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
];

export const usePlayer = create<PlayerState>()(
  persist(
    (set, get) => ({
      nick: '',
      difficulty: 'easy',
      xp: 0,
      coins: 0,
      levelsWon: 0,
      best: 0,
      soundOn: false,
      bgMode: 'synthgrid',
      autoCycleBg: true,
      paletteIndex: 0,
      reducedFx: false,
      games: emptyGames(),
      achievements: [],
      toasts: [],
      setup: (nick, difficulty) => set({ nick, difficulty }),
      toggleSound: () => {
        const next = !get().soundOn;
        setSoundEnabled(next);
        set({ soundOn: next });
        if (next) sfx.click();
      },
      setBgMode: (bgMode) => set({ bgMode }),
      cycleBgMode: () => {
        const idx = BG_MODES.findIndex((m) => m.id === get().bgMode);
        const next = BG_MODES[(idx + 1) % BG_MODES.length].id;
        set({ bgMode: next });
      },
      shiftPalette: () => set((s) => ({ paletteIndex: (s.paletteIndex + 1) % PALETTES.length })),
      toggleAutoCycleBg: () => set((s) => ({ autoCycleBg: !s.autoCycleBg })),
      toggleReducedFx: () => set((s) => ({ reducedFx: !s.reducedFx })),
      reward: (xp, coins = 20, wonLevel = true) =>
        set((s) => {
          const prevRank = getRankTitle(s.xp);
          const nextXp = s.xp + xp;
          const nextRank = getRankTitle(nextXp);
          let toasts = s.toasts;
          const achievements = [...s.achievements];
          if (wonLevel && !achievements.includes('first_blood')) {
            achievements.push('first_blood');
            toasts = enqueueToast(toasts, {
              title: 'Achievement Unlocked: First Blood',
              subtitle: 'You cleared your very first level!',
              accent: '#FF2E93',
            });
            sfx.achievement();
          }
          if (nextRank !== prevRank) {
            toasts = enqueueToast(toasts, {
              title: `Rank Up: ${nextRank}!`,
              subtitle: `Reached ${nextXp} XP`,
              accent: '#CCFF00',
            });
          }
          return {
            xp: nextXp,
            coins: s.coins + coins,
            levelsWon: s.levelsWon + (wonLevel ? 1 : 0),
            achievements,
            toasts,
          };
        }),
      recordGame: (gameId, score, won) =>
        set((s) => {
          const current = s.games[gameId] || { bestScore: 0, plays: 0, wins: 0 };
          const updated: GameStats = {
            bestScore: Math.max(current.bestScore, score),
            plays: current.plays + 1,
            wins: current.wins + (won ? 1 : 0),
          };
          const games = { ...s.games, [gameId]: updated };
          let achievements = [...s.achievements];
          let toasts = s.toasts;

          if (won) {
            const ach = GAME_WIN_ACHIEVEMENTS[gameId];
            if (ach && !achievements.includes(ach.id)) {
              achievements.push(ach.id);
              toasts = enqueueToast(toasts, {
                title: `Achievement: ${ach.title}`,
                subtitle: ach.desc,
                accent: '#00F5FF',
              });
              sfx.achievement();
            }
            const wonAll = GAMES.every((g) => (games[g.id]?.wins || 0) > 0);
            if (wonAll && !achievements.includes('arcade_legend')) {
              achievements.push('arcade_legend');
              toasts = enqueueToast(toasts, {
                title: 'Achievement: Arcade Legend!',
                subtitle: 'You conquered all 8 Mindverse games!',
                accent: '#CCFF00',
              });
            }
          }

          return {
            games,
            best: gameId === 'riddle-quest' ? Math.max(s.best, score) : s.best,
            achievements,
            toasts,
          };
        }),
      unlockAchievement: (id, title, desc) =>
        set((s) => {
          if (s.achievements.includes(id)) return s;
          sfx.achievement();
          return {
            achievements: [...s.achievements, id],
            toasts: enqueueToast(s.toasts, {
              title: `Achievement: ${title}`,
              subtitle: desc,
              accent: '#FFE600',
            }),
          };
        }),
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    }),
    {
      name: 'nmv-player-v2',
      partialize: (s) => ({
        nick: s.nick,
        difficulty: s.difficulty,
        xp: s.xp,
        coins: s.coins,
        levelsWon: s.levelsWon,
        best: s.best,
        soundOn: s.soundOn,
        bgMode: s.bgMode,
        autoCycleBg: s.autoCycleBg,
        paletteIndex: s.paletteIndex,
        reducedFx: s.reducedFx,
        games: s.games,
        achievements: s.achievements,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) setSoundEnabled(state.soundOn);
      },
    }
  )
);
