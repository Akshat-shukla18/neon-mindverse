import { useEffect, useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import { DIFFICULTY } from '../../data/difficulty';
import { fireConfetti } from '../../engine/confetti';
import { sfx } from '../../engine/sound';
import { normalize } from '../../engine/validation';
import { usePlayer } from '../../store/playerStore';

interface CipherPuzzle {
  encoded: string;
  answer: string;
  kind: string;
  hint: string;
  shift?: number;
}

const CAESAR = (str: string, shift: number) =>
  str.replace(/[A-Z]/g, (ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift + 26) % 26) + 65));

const ATBASH = (str: string) =>
  str.replace(/[A-Z]/g, (ch) => String.fromCharCode(90 - (ch.charCodeAt(0) - 65)));

const A1Z26 = (str: string) =>
  str
    .split('')
    .map((ch) => (ch === ' ' ? ' / ' : String(ch.charCodeAt(0) - 64)))
    .join(' ');

function buildPuzzles(): CipherPuzzle[] {
  const s1 = 3;
  const s2 = 5;
  return [
    {
      kind: 'CAESAR SHIFT',
      encoded: CAESAR('NEON', s1),
      answer: 'neon',
      shift: s1,
      hint: `Each letter shifted forward by +${s1}. Use the live decoder slider below!`,
    },
    {
      kind: 'REVERSE CODE',
      encoded: 'XIRTAM',
      answer: 'matrix',
      hint: 'Read the transmission backwards (from right to left).',
    },
    {
      kind: 'A1Z26 NUMBERS',
      encoded: A1Z26('CODE'),
      answer: 'code',
      hint: 'A=1, B=2, C=3, ... convert each number back into its alphabet letter.',
    },
    {
      kind: 'ATBASH MIRROR',
      encoded: ATBASH('PULSE'),
      answer: 'pulse',
      hint: 'Mirror alphabet: A↔Z, B↔Y, C↔X, D↔W ...',
    },
    {
      kind: 'CAESAR SHIFT',
      encoded: CAESAR('CIPHER', s2),
      answer: 'cipher',
      shift: s2,
      hint: `Shift every letter backward by -${s2} using the slider.`,
    },
  ];
}

export default function CipherLab() {
  const { difficulty, reward, recordGame, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];

  const [puzzles, setPuzzles] = useState<CipherPuzzle[]>(buildPuzzles);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [slider, setSlider] = useState(0);
  const [hint, setHint] = useState(false);
  const [attempts, setAttempts] = useState(d.attempts);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [msg, setMsg] = useState('');
  const [endTime, setEndTime] = useState(() => Date.now() + d.seconds * 1000);
  const [now, setNow] = useState(Date.now());

  const left = Math.max(0, Math.ceil((endTime - now) / 1000));
  const cur = puzzles[idx];

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status === 'playing' && now >= endTime) {
      sfx.gameOver();
      setStatus('lost');
      setMsg(`Signal lost! Answer was “${cur.answer.toUpperCase()}”.`);
    }
  }, [now, endTime, status, cur.answer]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status !== 'playing') return;
    const v = normalize(input);
    if (!v) return;
    setInput('');

    if (v === cur.answer) {
      const xp = Math.round((110 + left * 2 + attempts * 15 - (hint ? d.hintCost : 0)) * d.multiplier);
      const total = score + Math.max(20, xp);
      setScore(total);
      reward(Math.max(20, xp), 22, true);
      shiftPalette();

      const isFinal = idx === puzzles.length - 1;
      if (isFinal) {
        sfx.victory();
        fireConfetti({ intensity: 'grand' });
        recordGame('cipher-lab', total, true);
        setMsg(`ALL TRANSMISSIONS DECRYPTED! +${xp} XP`);
      } else {
        sfx.correct();
        fireConfetti({ intensity: 'medium' });
        setMsg(`Decrypted! +${xp} XP`);
      }
      setStatus('won');
    } else {
      sfx.wrong();
      const nextAtt = attempts - 1;
      setAttempts(nextAtt);
      if (nextAtt <= 0) {
        setStatus('lost');
        setMsg(`Out of attempts! Answer was “${cur.answer.toUpperCase()}”.`);
      } else {
        setMsg('Decryption mismatch — inspect the cipher closely!');
      }
    }
  };

  const loadLevel = (nextIdx: number, replay = false) => {
    if (replay) {
      setPuzzles(buildPuzzles());
      setScore(0);
    }
    setIdx(nextIdx);
    setInput('');
    setSlider(0);
    setHint(false);
    setAttempts(d.attempts);
    setEndTime(Date.now() + d.seconds * 1000);
    setNow(Date.now());
    setStatus('playing');
    setMsg('');
  };

  const shiftedPreview =
    cur.kind === 'CAESAR SHIFT' ? CAESAR(cur.encoded, -slider) : cur.encoded;

  return (
    <GameShell
      title="CIPHER LAB"
      subtitle="Decode secret transmissions"
      accent="#FF9E00"
      levelLabel={`Code ${idx + 1}/${puzzles.length}`}
      secondsLeft={status === 'playing' ? left : undefined}
      maxSeconds={d.seconds}
      score={score}
      attemptsLeft={attempts}
    >
      <div className="nmv-glass flex flex-col gap-5 rounded-[32px] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-amber-400/50 bg-amber-400/15 px-3 py-1 text-xs font-bold tracking-wider text-amber-300">
            {cur.kind}
          </span>
          <span className="text-xs text-white/60">Crack the intercepted signal</span>
        </div>

        <div className="break-words rounded-2xl border border-amber-400/40 bg-[#090315]/85 px-3 py-5 text-center font-display text-2xl tracking-[0.14em] text-amber-300 shadow-[0_0_24px_rgba(255,158,0,0.2)] sm:py-6 sm:text-5xl sm:tracking-[0.28em]">
          {cur.encoded}
        </div>

        {/* Interactive Live Caesar Decoder Slider */}
        {cur.kind === 'CAESAR SHIFT' && status === 'playing' && (
          <div className="rounded-2xl border border-cyan/35 bg-cyan/10 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-cyan">
              <span>Live Shift Wheel Tool (-{slider})</span>
              <span className="font-display text-base tracking-[0.2em] text-white">{shiftedPreview}</span>
            </div>
            <input
              type="range"
              min={0}
              max={10}
              value={slider}
              onChange={(e) => setSlider(Number(e.target.value))}
              className="mt-3 w-full accent-[#00F5FF]"
            />
          </div>
        )}

        {status === 'playing' && (
          <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
            <input
              className="nmv-input flex-1 text-base uppercase tracking-widest"
              placeholder="Enter decoded word..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              autoFocus
            />
            <JellyButton type="submit" variant="pink">
              Decrypt
            </JellyButton>
            <JellyButton
              type="button"
              variant="lavender"
              disabled={hint}
              onClick={() => {
                sfx.hint();
                setHint(true);
              }}
            >
              {hint ? 'Hint shown' : 'Hint'}
            </JellyButton>
          </form>
        )}

        {hint && (
          <p className="rounded-2xl border border-cyan/40 bg-cyan/10 px-4 py-3 text-sm text-cyan">
            <b>Hint:</b> {cur.hint}
          </p>
        )}

        {msg && (
          <p className={`text-base font-bold ${status === 'won' ? 'text-lime' : status === 'lost' ? 'text-pink' : 'text-amber-300'}`}>
            {msg}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          {status === 'won' &&
            (idx < puzzles.length - 1 ? (
              <JellyButton variant="lime" size="lg" onClick={() => loadLevel(idx + 1)}>
                Next Cipher →
              </JellyButton>
            ) : (
              <JellyButton variant="pink" size="lg" onClick={() => loadLevel(0, true)}>
                Play Again
              </JellyButton>
            ))}
          {status === 'lost' && (
            <JellyButton variant="pink" onClick={() => loadLevel(idx)}>
              Retry Cipher
            </JellyButton>
          )}
        </div>
      </div>
    </GameShell>
  );
}
