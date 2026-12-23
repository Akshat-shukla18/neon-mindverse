import { motion } from 'framer-motion';
import { useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import TreasureChest from '../../components/three/TreasureChest';
import { useRiddleQuest } from './useRiddleQuest';

export default function RiddleQuest() {
  const g = useRiddleQuest();
  const [text, setText] = useState('');
  const locksCleared = g.status === 'won' ? g.level + 1 : g.level;
  const allCleared = g.status === 'won' && g.level === g.totalLevels - 1;

  return (
    <GameShell
      title="RIDDLE QUEST"
      subtitle="Five locks, one treasure"
      accent="#FF2E93"
      levelLabel={`${g.lockLabel} (${g.level + 1}/${g.totalLevels})`}
      secondsLeft={g.status === 'playing' ? g.left : undefined}
      maxSeconds={g.maxSeconds}
      score={g.score}
      attemptsLeft={g.attempts}
    >
      <div className="flex flex-col gap-4">
        {/* 3D Interactive Lock Rings & Treasure Chest */}
        <div className="nmv-glass overflow-hidden rounded-[26px] border-pink/50 px-3 py-2 sm:rounded-[32px] sm:px-4">
          <TreasureChest open={allCleared} locksCleared={locksCleared} heightClass="h-44 sm:h-60" />
          <div className="mb-2 flex items-center justify-center gap-2">
            {Array.from({ length: g.totalLevels }).map((_, i) => {
              const cleared = i < locksCleared;
              const current = i === g.level && g.status === 'playing';
              return (
                <div
                  key={i}
                  className="flex h-7 w-7 items-center justify-center rounded-full border text-xs font-bold transition-all duration-500"
                  style={{
                    borderColor: cleared ? '#CCFF00' : current ? '#FF2E93' : 'rgba(255,255,255,0.2)',
                    background: cleared
                      ? 'rgba(204,255,0,0.22)'
                      : current
                        ? 'rgba(255,46,147,0.28)'
                        : 'rgba(255,255,255,0.05)',
                    color: cleared ? '#CCFF00' : current ? '#FFFFFF' : 'rgba(255,255,255,0.4)',
                    boxShadow: cleared ? '0 0 14px #CCFF0088' : current ? '0 0 14px #FF2E9388' : 'none',
                  }}
                >
                  {cleared ? '✓' : i + 1}
                </div>
              );
            })}
          </div>
        </div>

        {/* Riddle Panel */}
        <motion.div
          key={g.level}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={`nmv-glass rounded-[32px] p-6 sm:p-8 ${g.shake ? 'animate-shake border-pink' : ''}`}
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-pink/50 bg-pink/15 px-3 py-1 text-xs font-bold tracking-wider text-pink">
              {g.title}
            </span>
            {g.status === 'won' && (
              <span className="rounded-full border border-lime/60 bg-lime/20 px-3 py-1 text-xs font-bold text-lime">
                🎉 Confetti Unlocked!
              </span>
            )}
          </div>

          <p className="mt-4 text-lg font-medium leading-relaxed text-white sm:text-2xl">{g.riddle.q}</p>

          {g.status === 'playing' && (
            <form
              className="mt-6 flex flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                g.submit(text);
                setText('');
              }}
            >
              <input
                aria-label="Your answer"
                className="nmv-input flex-1 text-base"
                placeholder="Type your answer to crack this lock..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                autoFocus
              />
              <JellyButton type="submit" variant="pink" size="md">
                Unlock
              </JellyButton>
              <JellyButton type="button" variant="lavender" size="md" onClick={g.showHint} disabled={g.hint}>
                {g.hint ? 'Hint shown' : g.hintCost > 0 ? `Hint (-${g.hintCost} XP)` : 'Hint'}
              </JellyButton>
            </form>
          )}

          {g.hint && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-2xl border border-cyan/40 bg-cyan/10 px-4 py-3 text-sm text-cyan"
            >
              <b>Hint:</b> {g.riddle.hint} Starts with “{g.riddle.a[0][0].toUpperCase()}” ({g.riddle.a[0].length} chars).
            </motion.div>
          )}

          {g.msg && (
            <p
              className={`mt-4 text-base font-bold ${
                g.status === 'won' ? 'text-lime' : g.status === 'lost' ? 'text-pink' : 'text-amber-300'
              }`}
            >
              {g.msg}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            {g.status === 'won' &&
              (g.level < g.totalLevels - 1 ? (
                <JellyButton variant="lime" size="lg" onClick={g.next}>
                  Next Lock →
                </JellyButton>
              ) : (
                <JellyButton variant="pink" size="lg" onClick={g.replay}>
                  Play Again
                </JellyButton>
              ))}
            {g.status === 'lost' && (
              <JellyButton variant="pink" size="md" onClick={g.retry}>
                Retry Lock
              </JellyButton>
            )}
          </div>
        </motion.div>
      </div>
    </GameShell>
  );
}
