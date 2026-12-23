import { useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import { DIFFICULTY } from '../../data/difficulty';
import { fireConfetti } from '../../engine/confetti';
import { sfx } from '../../engine/sound';
import { usePlayer } from '../../store/playerStore';

interface GuessEntry {
  digits: number[];
  exact: number;
  close: number;
}

function generateSecret(length: number): number[] {
  const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const code: number[] = [];
  while (code.length < length) {
    const idx = Math.floor(Math.random() * pool.length);
    code.push(pool.splice(idx, 1)[0]);
  }
  return code;
}

function evaluate(secret: number[], guess: number[]): { exact: number; close: number } {
  let exact = 0;
  let close = 0;
  guess.forEach((d, i) => {
    if (d === secret[i]) exact++;
    else if (secret.includes(d)) close++;
  });
  return { exact, close };
}

export default function LogicLock() {
  const { difficulty, reward, recordGame, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];
  const len = difficulty === 'easy' ? 3 : 4;
  const maxTries = difficulty === 'easy' ? 8 : difficulty === 'medium' ? 7 : 6;

  const [secret, setSecret] = useState<number[]>(() => generateSecret(len));
  const [dial, setDial] = useState<number[]>(() => Array.from({ length: len }, (_, i) => i));
  const [history, setHistory] = useState<GuessEntry[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState(`Crack the ${len}-digit vault code! All digits are unique.`);

  const bump = (idx: number, delta: number) => {
    if (status !== 'playing') return;
    sfx.click();
    setDial((prev) => prev.map((v, i) => (i === idx ? (v + delta + 10) % 10 : v)));
  };

  const submitGuess = () => {
    if (status !== 'playing') return;
    const res = evaluate(secret, dial);
    const entry: GuessEntry = { digits: [...dial], ...res };
    const nextHist = [entry, ...history];
    setHistory(nextHist);

    if (res.exact === len) {
      const triesLeft = maxTries - nextHist.length;
      const xp = Math.round((180 + triesLeft * 45) * d.multiplier);
      setScore(xp);
      reward(xp, 40, true);
      shiftPalette();
      sfx.victory();
      fireConfetti({ intensity: 'grand' });
      recordGame('logic-lock', xp, true);
      setStatus('won');
      setMsg(`VAULT CRACKED! Secret code ${secret.join('')} unlocked! +${xp} XP & +40 coins`);
    } else if (nextHist.length >= maxTries) {
      sfx.gameOver();
      setStatus('lost');
      setMsg(`Vault locked down! The secret code was ${secret.join('')}.`);
    } else {
      sfx.hint();
      setMsg(`${res.exact} exact match${res.exact === 1 ? '' : 'es'}, ${res.close} right digit wrong spot.`);
    }
  };

  const reset = () => {
    setSecret(generateSecret(len));
    setDial(Array.from({ length: len }, (_, i) => i));
    setHistory([]);
    setScore(0);
    setStatus('playing');
    setMsg(`Crack the ${len}-digit vault code! All digits are unique.`);
  };

  return (
    <GameShell
      title="LOGIC LOCK"
      subtitle="Crack the neon vault code"
      accent="#00BBF9"
      levelLabel={`${len}-digit vault`}
      attemptsLeft={Math.max(0, maxTries - history.length)}
      score={score}
    >
      <div className="nmv-glass flex flex-col items-center gap-6 rounded-[32px] p-6 sm:p-8">
        <p className="text-center text-sm font-medium text-white/85">{msg}</p>

        {/* Interactive Vault Dials */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-5">
          {dial.map((val, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                disabled={status !== 'playing'}
                onClick={() => bump(i, 1)}
                className="flex h-10 w-12 items-center justify-center rounded-full border border-cyan/45 bg-cyan/10 text-cyan transition hover:bg-cyan/25"
                aria-label={`Increase digit ${i + 1}`}
              >
                ▲
              </button>
              <div
                className="flex h-16 w-14 items-center justify-center rounded-2xl border-2 font-display text-3xl text-white sm:h-24 sm:w-20 sm:text-5xl"
                style={{
                  borderColor: status === 'won' ? '#CCFF00' : '#00BBF9',
                  background: status === 'won' ? 'rgba(204,255,0,0.2)' : 'rgba(6,22,42,0.85)',
                  boxShadow: status === 'won' ? '0 0 28px rgba(204,255,0,0.5)' : '0 0 22px rgba(0,187,249,0.32)',
                }}
              >
                {val}
              </div>
              <button
                type="button"
                disabled={status !== 'playing'}
                onClick={() => bump(i, -1)}
                className="flex h-10 w-12 items-center justify-center rounded-full border border-cyan/45 bg-cyan/10 text-cyan transition hover:bg-cyan/25"
                aria-label={`Decrease digit ${i + 1}`}
              >
                ▼
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          {status === 'playing' ? (
            <JellyButton variant="cyan" size="lg" onClick={submitGuess}>
              Test Code
            </JellyButton>
          ) : (
            <JellyButton variant="pink" size="lg" onClick={reset}>
              New Vault Code
            </JellyButton>
          )}
        </div>

        {/* Clue History Log */}
        {history.length > 0 && (
          <div className="w-full max-w-md space-y-2 rounded-2xl border border-purple-500/35 bg-[#090315]/75 p-4">
            <div className="mb-2 flex justify-between text-[11px] font-bold uppercase tracking-widest text-white/50">
              <span>Guess</span>
              <span>Exact · Close</span>
            </div>
            {history.map((h, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2 font-mono text-sm"
              >
                <span className="font-display tracking-[0.28em] text-white">{h.digits.join('')}</span>
                <div className="flex items-center gap-3 text-xs font-bold">
                  <span className="text-lime">{h.exact} Exact</span>
                  <span className="text-cyan">{h.close} Close</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </GameShell>
  );
}
