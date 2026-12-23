import { useEffect, useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import { DIFFICULTY } from '../../data/difficulty';
import { fireConfetti } from '../../engine/confetti';
import { sfx } from '../../engine/sound';
import { usePlayer } from '../../store/playerStore';

const SYMBOLS = ['⚡', '💎', '🌀', '🔥', '🚀', '🎯', '🪐', '🔮', '👾', '⭐'];

interface Card {
  uid: number;
  symbol: string;
  matched: boolean;
}

function buildDeck(pairs: number): Card[] {
  const chosen = SYMBOLS.slice(0, pairs);
  const deck = [...chosen, ...chosen]
    .sort(() => Math.random() - 0.5)
    .map((symbol, uid) => ({ uid, symbol, matched: false }));
  return deck;
}

const PAIRS_BY_DIFF = {
  easy: [4, 6, 8],
  medium: [6, 8, 10],
  hard: [6, 8, 10],
};

export default function MemoryRush() {
  const { difficulty, reward, recordGame, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];
  const rounds = PAIRS_BY_DIFF[difficulty];

  const [round, setRound] = useState(0);
  const [deck, setDeck] = useState<Card[]>(() => buildDeck(rounds[0]));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [preview, setPreview] = useState(true);
  const [locked, setLocked] = useState(false);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [endTime, setEndTime] = useState(() => Date.now() + d.seconds * 1000);
  const [now, setNow] = useState(Date.now());
  const [msg, setMsg] = useState('Memorize the glowing symbols!');

  const left = Math.max(0, Math.ceil((endTime - now) / 1000));

  useEffect(() => {
    setPreview(true);
    const t = setTimeout(() => {
      setPreview(false);
      setMsg('Find every matching pair before time runs out!');
    }, difficulty === 'hard' ? 1100 : 1800);
    return () => clearTimeout(t);
  }, [round, difficulty]);

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status === 'playing' && now >= endTime) {
      sfx.gameOver();
      setStatus('lost');
      setMsg("Time's up! Give it another rush.");
    }
  }, [now, endTime, status]);

  const handleFlip = (idx: number) => {
    if (status !== 'playing' || preview || locked || flipped.includes(idx) || deck[idx].matched) return;
    sfx.click();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setLocked(true);
      const [a, b] = nextFlipped;
      if (deck[a].symbol === deck[b].symbol) {
        sfx.correct();
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        const pts = Math.round((40 + nextStreak * 15) * d.multiplier);
        const nextScore = score + pts;
        setScore(nextScore);
        const nextDeck = deck.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setDeck(nextDeck);
        setFlipped([]);
        setLocked(false);

        if (nextDeck.every((c) => c.matched)) {
          const bonus = Math.round((80 + left * 2) * d.multiplier);
          const total = nextScore + bonus;
          setScore(total);
          reward(bonus, 25, true);
          shiftPalette();
          const isFinal = round === rounds.length - 1;
          if (isFinal) {
            sfx.victory();
            fireConfetti({ intensity: 'grand' });
            recordGame('memory-rush', total, true);
            setMsg(`MEMORY MASTERED! +${bonus} XP & +25 coins!`);
          } else {
            fireConfetti({ intensity: 'medium' });
            setMsg(`Round ${round + 1} cleared! +${bonus} XP`);
          }
          setStatus('won');
        } else {
          setMsg(`Match! +${pts} pts${nextStreak > 1 ? ` (🔥 x${nextStreak})` : ''}`);
        }
      } else {
        sfx.wrong();
        setStreak(0);
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  const startRound = (nextRound: number, resetScore = false) => {
    setRound(nextRound);
    setDeck(buildDeck(rounds[nextRound]));
    setFlipped([]);
    setLocked(false);
    setStreak(0);
    if (resetScore) setScore(0);
    setEndTime(Date.now() + d.seconds * 1000);
    setNow(Date.now());
    setStatus('playing');
    setMsg('Memorize the glowing symbols!');
  };

  const pairs = rounds[round];
  const cols = pairs <= 4 ? 'grid-cols-4' : pairs <= 6 ? 'grid-cols-4' : 'grid-cols-4 sm:grid-cols-5';

  return (
    <GameShell
      title="MEMORY RUSH"
      subtitle="Flip fast, match every pair"
      accent="#00F5FF"
      levelLabel={`Round ${round + 1}/${rounds.length}`}
      secondsLeft={status === 'playing' ? left : undefined}
      maxSeconds={d.seconds}
      score={score}
      streak={streak}
    >
      <div className="nmv-glass flex flex-col items-center gap-4 rounded-[28px] p-4 sm:gap-5 sm:rounded-[32px] sm:p-8">
        <p className="text-center text-xs font-medium text-white/85 sm:text-sm">{msg}</p>

        <div className={`grid w-full max-w-xl gap-2 sm:gap-3 ${cols}`}>
          {deck.map((card, i) => {
            const open = preview || card.matched || flipped.includes(i);
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(i)}
                className="perspective-1000 relative aspect-square cursor-pointer"
                aria-label={open ? card.symbol : 'Hidden card'}
              >
                <div
                  className={`preserve-3d relative h-full w-full transition-transform duration-300 ${
                    open ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Back */}
                  <div className="backface-hidden absolute inset-0 flex items-center justify-center rounded-2xl border-2 border-cyan/45 bg-gradient-to-br from-[#230e48] to-[#120726] text-2xl font-display text-cyan/70 shadow-[0_0_18px_rgba(0,245,255,0.2)] hover:border-cyan">
                    ?
                  </div>
                  {/* Front */}
                  <div
                    className={`backface-hidden rotate-y-180 absolute inset-0 flex items-center justify-center rounded-2xl border-2 text-3xl sm:text-4xl ${
                      card.matched
                        ? 'border-lime bg-lime/20 shadow-[0_0_20px_rgba(204,255,0,0.45)]'
                        : 'border-pink bg-pink/20 shadow-[0_0_18px_rgba(255,46,147,0.4)]'
                    }`}
                  >
                    {card.symbol}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          {status === 'won' &&
            (round < rounds.length - 1 ? (
              <JellyButton variant="cyan" size="lg" onClick={() => startRound(round + 1)}>
                Next Round →
              </JellyButton>
            ) : (
              <JellyButton variant="cyan" size="lg" onClick={() => startRound(0, true)}>
                Play Again
              </JellyButton>
            ))}
          {status === 'lost' && (
            <JellyButton variant="pink" onClick={() => startRound(round)}>
              Retry Round
            </JellyButton>
          )}
        </div>
      </div>
    </GameShell>
  );
}
