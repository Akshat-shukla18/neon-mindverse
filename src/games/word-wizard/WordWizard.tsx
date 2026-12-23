import { useEffect, useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import { DIFFICULTY } from '../../data/difficulty';
import { fireConfetti } from '../../engine/confetti';
import { sfx } from '../../engine/sound';
import { usePlayer } from '../../store/playerStore';

const WORD_BANK = {
  easy: [
    { word: 'LASER', hint: 'Focused beam of light' },
    { word: 'SPARK', hint: 'Tiny flash of energy' },
    { word: 'PRISM', hint: 'Splits white light into a rainbow' },
    { word: 'QUEST', hint: 'An epic mission or journey' },
    { word: 'ORBIT', hint: 'Path around a planet or star' },
  ],
  medium: [
    { word: 'CIPHER', hint: 'A secret code or message' },
    { word: 'MATRIX', hint: 'A grid of data or reality' },
    { word: 'PORTAL', hint: 'Gateway to another dimension' },
    { word: 'GALAXY', hint: 'Billions of stars bound together' },
    { word: 'ARCADE', hint: 'A hall filled with neon games' },
  ],
  hard: [
    { word: 'QUANTUM', hint: 'Smallest discrete unit of physics' },
    { word: 'NEURON', hint: 'Signal-firing cell inside the brain' },
    { word: 'PHANTOM', hint: 'A ghost or illusion in the dark' },
    { word: 'ECLIPSE', hint: 'When one cosmic body shadows another' },
    { word: 'SYNTH', hint: 'Electronic instrument of retro waves' },
  ],
};

function scramble(word: string): { id: number; ch: string }[] {
  let chars = word.split('');
  for (let attempt = 0; attempt < 10; attempt++) {
    chars = [...chars].sort(() => Math.random() - 0.5);
    if (chars.join('') !== word) break;
  }
  return chars.map((ch, id) => ({ id, ch }));
}

export default function WordWizard() {
  const { difficulty, reward, recordGame, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];
  const words = WORD_BANK[difficulty];

  const [idx, setIdx] = useState(0);
  const [tiles, setTiles] = useState(() => scramble(words[0].word));
  const [picked, setPicked] = useState<number[]>([]);
  const [hintShown, setHintShown] = useState(false);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [msg, setMsg] = useState('Click the glowing letter tiles to spell the secret word!');
  const [endTime, setEndTime] = useState(() => Date.now() + d.seconds * 1000);
  const [now, setNow] = useState(Date.now());

  const left = Math.max(0, Math.ceil((endTime - now) / 1000));
  const cur = words[idx];
  const built = picked.map((i) => tiles[i].ch).join('');

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status === 'playing' && now >= endTime) {
      sfx.gameOver();
      setStatus('lost');
      setMsg(`Time's up! The word was “${cur.word}”.`);
    }
  }, [now, endTime, status, cur.word]);

  const checkWord = (candidate: string) => {
    if (candidate.length !== cur.word.length) return;
    if (candidate === cur.word) {
      const xp = Math.round((100 + left * 2 - (hintShown ? d.hintCost : 0)) * d.multiplier);
      const total = score + Math.max(20, xp);
      setScore(total);
      reward(Math.max(20, xp), 20, true);
      shiftPalette();

      const isFinal = idx === words.length - 1;
      if (isFinal) {
        sfx.victory();
        fireConfetti({ intensity: 'grand' });
        recordGame('word-wizard', total, true);
        setMsg(`WORD WIZARD CONQUERED! +${xp} XP`);
      } else {
        sfx.correct();
        fireConfetti({ intensity: 'medium' });
        setMsg(`Spell cast! “${cur.word}” unlocked! +${xp} XP`);
      }
      setStatus('won');
    } else {
      sfx.wrong();
      setPicked([]);
      setMsg('Not quite that word — try a new order!');
    }
  };

  const tapTile = (tileIdx: number) => {
    if (status !== 'playing' || picked.includes(tileIdx)) return;
    sfx.click();
    const next = [...picked, tileIdx];
    setPicked(next);
    checkWord(next.map((i) => tiles[i].ch).join(''));
  };

  const loadWord = (nextIdx: number, replay = false) => {
    if (replay) setScore(0);
    setIdx(nextIdx);
    setTiles(scramble(words[nextIdx].word));
    setPicked([]);
    setHintShown(false);
    setEndTime(Date.now() + d.seconds * 1000);
    setNow(Date.now());
    setStatus('playing');
    setMsg('Click the glowing letter tiles to spell the secret word!');
  };

  return (
    <GameShell
      title="WORD WIZARD"
      subtitle="Unscramble neon anagrams"
      accent="#D8B4FE"
      levelLabel={`Word ${idx + 1}/${words.length}`}
      secondsLeft={status === 'playing' ? left : undefined}
      maxSeconds={d.seconds}
      score={score}
    >
      <div className="nmv-glass flex flex-col items-center gap-6 rounded-[32px] p-6 sm:p-8">
        <p className="text-center text-sm font-medium text-white/85">{msg}</p>

        {/* Answer Slots */}
        <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2.5">
          {cur.word.split('').map((_, slotIdx) => {
            const ch = built[slotIdx];
            return (
              <div
                key={slotIdx}
                className="flex h-11 w-10 items-center justify-center rounded-xl border-2 font-display text-lg transition-all sm:h-16 sm:w-14 sm:rounded-2xl sm:text-2xl"
                style={{
                  borderColor: ch ? '#00F5FF' : 'rgba(216,180,254,0.35)',
                  background: ch ? 'rgba(0,245,255,0.16)' : 'rgba(10,5,24,0.65)',
                  color: '#FFFFFF',
                  boxShadow: ch ? '0 0 18px rgba(0,245,255,0.35)' : 'none',
                }}
              >
                {ch || ''}
              </div>
            );
          })}
        </div>

        {/* Scrambled Letter Tiles */}
        {status === 'playing' && (
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {tiles.map((t, i) => {
              const used = picked.includes(i);
              return (
                <button
                  key={t.id}
                  type="button"
                  disabled={used}
                  onClick={() => tapTile(i)}
                  className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#D8B4FE] bg-[#2a134e]/85 font-display text-xl text-white shadow-[0_0_16px_rgba(216,180,254,0.35)] transition hover:scale-105 hover:border-pink disabled:scale-90 disabled:opacity-25 sm:h-16 sm:w-16 sm:rounded-2xl sm:text-2xl"
                >
                  {t.ch}
                </button>
              );
            })}
          </div>
        )}

        {hintShown && (
          <p className="rounded-2xl border border-cyan/40 bg-cyan/10 px-4 py-2.5 text-sm text-cyan">
            <b>Hint:</b> {cur.hint} (Starts with “{cur.word[0]}”)
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          {status === 'playing' && (
            <>
              <JellyButton variant="ghost" size="sm" onClick={() => setPicked((p) => p.slice(0, -1))}>
                Undo
              </JellyButton>
              <JellyButton variant="ghost" size="sm" onClick={() => setPicked([])}>
                Clear
              </JellyButton>
              <JellyButton
                variant="lavender"
                size="sm"
                disabled={hintShown}
                onClick={() => {
                  sfx.hint();
                  setHintShown(true);
                }}
              >
                {hintShown ? 'Hint shown' : 'Hint'}
              </JellyButton>
            </>
          )}
          {status === 'won' &&
            (idx < words.length - 1 ? (
              <JellyButton variant="lime" size="lg" onClick={() => loadWord(idx + 1)}>
                Next Word →
              </JellyButton>
            ) : (
              <JellyButton variant="pink" size="lg" onClick={() => loadWord(0, true)}>
                Play Again
              </JellyButton>
            ))}
          {status === 'lost' && (
            <JellyButton variant="pink" onClick={() => loadWord(idx)}>
              Retry Word
            </JellyButton>
          )}
        </div>
      </div>
    </GameShell>
  );
}
