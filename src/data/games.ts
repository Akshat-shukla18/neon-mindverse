export type GameId =
  | 'riddle-quest'
  | 'mind-maze'
  | 'memory-rush'
  | 'pattern-breaker'
  | 'cipher-lab'
  | 'number-ninja'
  | 'word-wizard'
  | 'logic-lock';

export interface GameMeta {
  id: GameId;
  title: string;
  route: string;
  subtitle: string;
  accent: string;
  glow: string;
  row: 1 | 2;
  icon: string;
}

export const GAMES: GameMeta[] = [
  {
    id: 'riddle-quest',
    title: 'RIDDLE QUEST',
    route: '/riddle-quest',
    subtitle: 'Five locks, one treasure.',
    accent: '#FF2E93',
    glow: 'rgba(255, 46, 147, 0.55)',
    row: 1,
    icon: '🔐',
  },
  {
    id: 'mind-maze',
    title: 'MIND MAZE',
    route: '/mind-maze',
    subtitle: 'Escape the shifting neon grid.',
    accent: '#CCFF00',
    glow: 'rgba(204, 255, 0, 0.45)',
    row: 1,
    icon: '🌀',
  },
  {
    id: 'memory-rush',
    title: 'MEMORY RUSH',
    route: '/memory-rush',
    subtitle: 'Flip fast, match every pair.',
    accent: '#00F5FF',
    glow: 'rgba(0, 245, 255, 0.45)',
    row: 1,
    icon: '⚡',
  },
  {
    id: 'pattern-breaker',
    title: 'PATTERN BREAKER',
    route: '/pattern-breaker',
    subtitle: 'Echo the pulse before it fades.',
    accent: '#9D00FF',
    glow: 'rgba(157, 0, 255, 0.5)',
    row: 1,
    icon: '🎛️',
  },
  {
    id: 'cipher-lab',
    title: 'CIPHER LAB',
    route: '/cipher-lab',
    subtitle: 'Decode secret transmissions.',
    accent: '#FF9E00',
    glow: 'rgba(255, 158, 0, 0.45)',
    row: 2,
    icon: '🧩',
  },
  {
    id: 'number-ninja',
    title: 'NUMBER NINJA',
    route: '/number-ninja',
    subtitle: 'Rapid-fire math & sequences.',
    accent: '#39FF14',
    glow: 'rgba(57, 255, 20, 0.42)',
    row: 2,
    icon: '🔢',
  },
  {
    id: 'word-wizard',
    title: 'WORD WIZARD',
    route: '/word-wizard',
    subtitle: 'Unscramble neon anagrams.',
    accent: '#D8B4FE',
    glow: 'rgba(216, 180, 254, 0.45)',
    row: 2,
    icon: '✨',
  },
  {
    id: 'logic-lock',
    title: 'LOGIC LOCK',
    route: '/logic-lock',
    subtitle: 'Crack the 3D vault code.',
    accent: '#00BBF9',
    glow: 'rgba(0, 187, 249, 0.45)',
    row: 2,
    icon: '🗝️',
  },
];

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_blood', title: 'First Blood', desc: 'Clear your first level in any game' },
  { id: 'quick_thinker', title: 'Quick Thinker', desc: 'Clear a level with over 60% time left' },
  { id: 'no_mistakes', title: 'No Mistakes', desc: 'Solve a riddle or lock with zero misses' },
  { id: 'treasure_hunter', title: 'Treasure Hunter', desc: 'Open the Riddle Quest treasure chest' },
  { id: 'perfect_run', title: 'Perfect Run', desc: 'Beat Riddle Quest with 0 hints & 0 misses' },
  { id: 'maze_runner', title: 'Maze Runner', desc: 'Escape all floors of Mind Maze' },
  { id: 'memory_ace', title: 'Memory Ace', desc: 'Complete Memory Rush' },
  { id: 'pattern_pro', title: 'Pattern Pro', desc: 'Conquer Pattern Breaker' },
  { id: 'cipher_breaker', title: 'Cipher Breaker', desc: 'Decrypt every code in Cipher Lab' },
  { id: 'number_ninja', title: 'Number Ninja', desc: 'Master Number Ninja' },
  { id: 'word_smith', title: 'Word Wizard', desc: 'Conquer Word Wizard' },
  { id: 'logic_lord', title: 'Logic Master', desc: 'Crack the Logic Lock vault' },
  { id: 'arcade_legend', title: 'Arcade Legend', desc: 'Win all 8 Mindverse games' },
];

export function getRankTitle(xp: number): string {
  if (xp >= 5000) return 'Mindverse Legend';
  if (xp >= 3000) return 'Mind Architect';
  if (xp >= 1800) return 'Cipher Master';
  if (xp >= 900) return 'Hacker';
  if (xp >= 300) return 'Explorer';
  return 'Rookie';
}

export function getRankProgress(xp: number): { current: string; next: string | null; pct: number } {
  const tiers = [
    { name: 'Rookie', min: 0 },
    { name: 'Explorer', min: 300 },
    { name: 'Hacker', min: 900 },
    { name: 'Cipher Master', min: 1800 },
    { name: 'Mind Architect', min: 3000 },
    { name: 'Mindverse Legend', min: 5000 },
  ];
  let idx = 0;
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (xp >= tiers[i].min) {
      idx = i;
      break;
    }
  }
  const cur = tiers[idx];
  const nxt = tiers[idx + 1];
  if (!nxt) return { current: cur.name, next: null, pct: 100 };
  const pct = Math.min(100, Math.round(((xp - cur.min) / (nxt.min - cur.min)) * 100));
  return { current: cur.name, next: nxt.name, pct };
}
