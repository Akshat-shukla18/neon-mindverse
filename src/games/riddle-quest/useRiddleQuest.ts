import { useEffect, useState } from 'react';
import { DIFFICULTY } from '../../data/difficulty';
import { LEVELS } from '../../data/riddles';
import { fireConfetti } from '../../engine/confetti';
import { levelXp } from '../../engine/scoring';
import { sfx } from '../../engine/sound';
import { normalize } from '../../engine/validation';
import { usePlayer } from '../../store/playerStore';

const draw = () => LEVELS.map((l) => l.bank[Math.floor(Math.random() * l.bank.length)]);

export function useRiddleQuest() {
  const { difficulty, reward, recordGame, unlockAchievement, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];

  const fresh = (level = 0, score = 0, usedHints = 0, totalMisses = 0) => ({
    level,
    score,
    attempts: d.attempts,
    end: Date.now() + d.seconds * 1000,
    status: 'playing' as 'playing' | 'won' | 'lost',
    hint: false,
    msg: '',
    shake: false,
    usedHints,
    totalMisses,
    levelMisses: 0,
  });

  const [set, setSet] = useState(draw);
  const [s, setS] = useState(() => fresh());
  const [now, setNow] = useState(Date.now());

  const left = Math.max(0, Math.ceil((s.end - now) / 1000));
  const riddle = set[s.level];

  useEffect(() => {
    if (s.status !== 'playing') return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [s.status]);

  useEffect(() => {
    if (s.status === 'playing' && Date.now() >= s.end) {
      sfx.gameOver();
      setS((prev) => ({ ...prev, status: 'lost', msg: "Time's up! The lock resets." }));
    }
  }, [now, s.status, s.end]);

  const submit = (text: string) => {
    const v = normalize(text);
    if (!v || s.status !== 'playing' || Date.now() >= s.end) return;

    if (riddle.a.includes(v)) {
      const xp = levelXp(s.level, left, s.attempts, s.hint ? d.hintCost : 0, d.multiplier);
      const score = s.score + xp;
      const isFinal = s.level === LEVELS.length - 1;

      reward(xp, isFinal ? 50 : 20, true);
      shiftPalette(); // Shift 3D background color palette on every riddle clear!

      if (left >= Math.ceil(d.seconds * 0.6)) {
        unlockAchievement('quick_thinker', 'Quick Thinker', 'Cleared a lock with over 60% time remaining!');
      }
      if (s.levelMisses === 0) {
        unlockAchievement('no_mistakes', 'No Mistakes', 'Cracked a lock with zero wrong attempts!');
      }

      if (isFinal) {
        sfx.victory();
        fireConfetti({ intensity: 'grand', originX: 0.5, originY: 0.4 });
        recordGame('riddle-quest', score, true);
        if (s.usedHints === 0 && s.totalMisses === 0) {
          unlockAchievement('perfect_run', 'Perfect Run', 'Beat Riddle Quest with 0 hints and 0 misses!');
        }
      } else {
        sfx.correct();
        fireConfetti({ intensity: 'medium', originX: 0.5, originY: 0.45 });
      }

      setS((prev) => ({
        ...prev,
        score,
        status: 'won',
        shake: false,
        msg: isFinal
          ? `VAULT UNLOCKED! +${xp} XP & +50 coins!`
          : `Lock ${prev.level + 1} cleared! +${xp} XP, +20 coins`,
      }));
    } else {
      sfx.wrong();
      const attempts = s.attempts - 1;
      setS((prev) => ({
        ...prev,
        attempts,
        levelMisses: prev.levelMisses + 1,
        totalMisses: prev.totalMisses + 1,
        shake: true,
        status: attempts > 0 ? 'playing' : 'lost',
        msg: attempts > 0 ? 'Not quite — try another answer.' : `Out of attempts! Answer was “${riddle.a[0]}”.`,
      }));
      setTimeout(() => setS((prev) => ({ ...prev, shake: false })), 400);
    }
  };

  const showHint = () => {
    if (s.hint || s.status !== 'playing') return;
    sfx.hint();
    setS((prev) => ({ ...prev, hint: true, usedHints: prev.usedHints + 1 }));
  };

  const restart = (level: number, score: number, usedHints: number, totalMisses: number) => {
    setNow(Date.now());
    setS(fresh(level, score, usedHints, totalMisses));
  };

  return {
    ...s,
    left,
    maxSeconds: d.seconds,
    riddle,
    totalLevels: LEVELS.length,
    title: LEVELS[s.level].title,
    lockLabel: LEVELS[s.level].lockLabel,
    hintCost: d.hintCost,
    submit,
    showHint,
    next: () => restart(s.level + 1, s.score, s.usedHints, s.totalMisses),
    retry: () => restart(s.level, s.score, s.usedHints, s.totalMisses + 1),
    replay: () => {
      setSet(draw());
      restart(0, 0, 0, 0);
    },
  };
}
