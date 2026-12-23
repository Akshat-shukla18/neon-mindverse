import { useEffect, useRef, useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import { DIFFICULTY } from '../../data/difficulty';
import { fireConfetti } from '../../engine/confetti';
import { sfx } from '../../engine/sound';
import { usePlayer } from '../../store/playerStore';

const PADS = [
  { label: 'ALPHA', color: '#FF2E93', freq: 261.63 },
  { label: 'BETA', color: '#00F5FF', freq: 329.63 },
  { label: 'GAMMA', color: '#CCFF00', freq: 392.0 },
  { label: 'DELTA', color: '#9D00FF', freq: 523.25 },
  { label: 'OMEGA', color: '#FF9E00', freq: 587.33 },
  { label: 'NOVA', color: '#39FF14', freq: 659.25 },
];

export default function PatternBreaker() {
  const { difficulty, reward, recordGame, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];
  const padCount = difficulty === 'easy' ? 4 : 6;
  const maxRounds = 5;

  const [round, setRound] = useState(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIdx, setInputIdx] = useState(0);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'roundWon' | 'victory' | 'lost'>('idle');
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState('Watch the glowing sequence, then echo it back!');
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((id) => clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const playSequence = (seq: number[]) => {
    clearTimers();
    setPhase('showing');
    setMsg(`Watch closely... (${seq.length} pulses)`);
    const gap = difficulty === 'hard' ? 460 : difficulty === 'medium' ? 580 : 720;

    seq.forEach((pad, idx) => {
      const t1 = window.setTimeout(() => {
        setLitPad(pad);
        sfx.pad(PADS[pad].freq);
      }, 360 + idx * gap);
      const t2 = window.setTimeout(() => setLitPad(null), 360 + idx * gap + gap * 0.58);
      timers.current.push(t1, t2);
    });

    const done = window.setTimeout(() => {
      setLitPad(null);
      setInputIdx(0);
      setPhase('input');
      setMsg('Your turn! Repeat the pattern.');
    }, 450 + seq.length * gap);
    timers.current.push(done);
  };

  const startGame = () => {
    const startLen = difficulty === 'hard' ? 4 : 3;
    const initial = Array.from({ length: startLen }, () => Math.floor(Math.random() * padCount));
    setRound(0);
    setScore(0);
    setSequence(initial);
    playSequence(initial);
  };

  const nextRound = () => {
    const nextSeq = [...sequence, Math.floor(Math.random() * padCount)];
    setRound((r) => r + 1);
    setSequence(nextSeq);
    playSequence(nextSeq);
  };

  const pressPad = (pad: number) => {
    if (phase !== 'input') return;
    sfx.pad(PADS[pad].freq);
    setLitPad(pad);
    const t = window.setTimeout(() => setLitPad(null), 180);
    timers.current.push(t);

    if (sequence[inputIdx] === pad) {
      if (inputIdx + 1 === sequence.length) {
        const xp = Math.round((85 + sequence.length * 25) * d.multiplier);
        const total = score + xp;
        setScore(total);
        reward(xp, 20, true);
        shiftPalette();

        if (round + 1 === maxRounds) {
          sfx.victory();
          fireConfetti({ intensity: 'grand' });
          recordGame('pattern-breaker', total, true);
          setPhase('victory');
          setMsg(`PATTERN BREAKER CONQUERED! +${xp} XP`);
        } else {
          sfx.correct();
          fireConfetti({ intensity: 'medium' });
          setPhase('roundWon');
          setMsg(`Sequence cracked! +${xp} XP`);
        }
      } else {
        setInputIdx((i) => i + 1);
      }
    } else {
      sfx.gameOver();
      setPhase('lost');
      setMsg(`Wrong pulse! The pattern broke at step ${inputIdx + 1}.`);
    }
  };

  return (
    <GameShell
      title="PATTERN BREAKER"
      subtitle="Echo the pulse before it fades"
      accent="#9D00FF"
      levelLabel={`Round ${Math.min(round + 1, maxRounds)}/${maxRounds}`}
      score={score}
    >
      <div className="nmv-glass flex flex-col items-center gap-6 rounded-[32px] p-6 sm:p-8">
        <p className="text-center text-base font-medium text-white/90">{msg}</p>

        {/* Sequence Progress Dots */}
        {sequence.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2">
            {sequence.map((_, i) => (
              <span
                key={i}
                className="h-3 w-3 rounded-full transition-all"
                style={{
                  background: i < inputIdx || phase === 'roundWon' || phase === 'victory' ? '#CCFF00' : 'rgba(255,255,255,0.2)',
                  boxShadow: i < inputIdx ? '0 0 10px #CCFF00' : 'none',
                }}
              />
            ))}
          </div>
        )}

        {/* Glowing Pads */}
        <div className={`grid w-full max-w-lg gap-3 sm:gap-4 ${padCount === 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {PADS.slice(0, padCount).map((p, idx) => {
            const lit = litPad === idx;
            return (
              <button
                key={p.label}
                type="button"
                disabled={phase !== 'input'}
                onClick={() => pressPad(idx)}
                className="flex h-24 flex-col items-center justify-center rounded-[22px] border-2 font-display text-xs tracking-widest transition-all duration-150 sm:h-32 sm:rounded-[26px] sm:text-sm"
                style={{
                  borderColor: p.color,
                  background: lit ? p.color : `${p.color}22`,
                  color: lit ? '#090414' : '#FFFFFF',
                  transform: lit ? 'scale(1.06)' : 'scale(1)',
                  boxShadow: lit ? `0 0 38px ${p.color}, inset 0 0 18px #fff` : `0 0 14px ${p.color}33`,
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {phase === 'idle' && (
            <JellyButton variant="pink" size="lg" onClick={startGame}>
              Start Sequence
            </JellyButton>
          )}
          {phase === 'roundWon' && (
            <JellyButton variant="lime" size="lg" onClick={nextRound}>
              Next Round →
            </JellyButton>
          )}
          {phase === 'victory' && (
            <JellyButton variant="pink" size="lg" onClick={startGame}>
              Play Again
            </JellyButton>
          )}
          {phase === 'lost' && (
            <>
              <JellyButton variant="cyan" onClick={() => playSequence(sequence)}>
                Replay Sequence
              </JellyButton>
              <JellyButton variant="pink" onClick={startGame}>
                Restart
              </JellyButton>
            </>
          )}
        </div>
      </div>
    </GameShell>
  );
}
