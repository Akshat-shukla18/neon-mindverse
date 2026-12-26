import { motion } from 'framer-motion';
import { type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { DIFFICULTY } from '../../data/difficulty';
import { usePlayer } from '../../store/playerStore';
import BgControls, { BgModeButton } from './BgControls';
import JellyButton from './JellyButton';

interface GameShellProps {
  title: string;
  subtitle?: string;
  accent: string;
  levelLabel?: string;
  secondsLeft?: number;
  maxSeconds?: number;
  score: number;
  attemptsLeft?: number;
  streak?: number;
  children: ReactNode;
}

export default function GameShell({
  title,
  subtitle,
  accent,
  levelLabel,
  secondsLeft,
  maxSeconds,
  score,
  attemptsLeft,
  streak,
  children,
}: GameShellProps) {
  const go = useNavigate();
  const nick = usePlayer((s) => s.nick);
  const difficulty = usePlayer((s) => s.difficulty);
  const soundOn = usePlayer((s) => s.soundOn);
  const toggleSound = usePlayer((s) => s.toggleSound);
  const d = DIFFICULTY[difficulty];

  const timePct =
    secondsLeft !== undefined && maxSeconds ? Math.max(0, Math.min(100, (secondsLeft / maxSeconds) * 100)) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="mx-auto flex w-full max-w-4xl flex-col gap-4 py-4"
    >
      {/* Top Game HUD Pill Bar */}
      <header
        className="flex flex-col gap-3 rounded-[24px] border bg-[#120829]/25 px-4 py-3 backdrop-blur-md sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:rounded-[28px] sm:px-5"
        style={{
          borderColor: `${accent}88`,
          boxShadow: `0 0 28px ${accent}26`,
        }}
      >
        <div className="flex items-center justify-between gap-2.5 sm:gap-3">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <BgModeButton className="px-3 py-1.5 text-[11px] sm:text-xs" />
            <div className="min-w-0">
              <h1 className="truncate font-display text-base tracking-wider sm:text-xl" style={{ color: accent }}>
                {title}
              </h1>
              <p className="truncate text-[11px] text-white/65 sm:text-xs">
                {nick || 'Player'} · {d.title}
                {subtitle ? ` · ${subtitle}` : ''}
              </p>
            </div>
          </div>
          <JellyButton variant={soundOn ? 'green' : 'red'} size="sm" className="shrink-0 sm:hidden" onClick={toggleSound}>
            {soundOn ? 'Sound on' : 'Sound off'}
          </JellyButton>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold sm:gap-2.5">
          {levelLabel && (
            <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-white/90 sm:px-3 sm:text-xs">
              {levelLabel}
            </span>
          )}
          {secondsLeft !== undefined && (
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] tabular-nums sm:px-3 sm:text-xs ${
                secondsLeft <= 8
                  ? 'animate-pulse border-pink-400 bg-pink-500/20 text-pink-200'
                  : 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200'
              }`}
            >
              ⏱ {secondsLeft}s
            </span>
          )}
          {attemptsLeft !== undefined && (
            <span className="rounded-full border border-purple-400/40 bg-purple-500/15 px-2.5 py-1 text-[11px] text-purple-100 sm:px-3 sm:text-xs">
              ❤️ {attemptsLeft}
            </span>
          )}
          {streak !== undefined && streak > 1 && (
            <span className="rounded-full border border-lime-400/50 bg-lime-400/15 px-2.5 py-1 text-[11px] text-lime-200 sm:px-3 sm:text-xs">
              🔥 x{streak}
            </span>
          )}
          <span className="rounded-full border border-amber-300/40 bg-amber-300/10 px-2.5 py-1 text-[11px] text-amber-200 tabular-nums sm:px-3 sm:text-xs">
            {score} pts
          </span>
          <JellyButton variant={soundOn ? 'green' : 'red'} size="sm" className="hidden sm:inline-flex" onClick={toggleSound}>
            {soundOn ? 'Sound on' : 'Sound off'}
          </JellyButton>
        </div>
      </header>

      {/* Timer Bar */}
      {timePct !== null && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full"
            animate={{ width: `${timePct}%` }}
            transition={{ duration: 0.25 }}
            style={{
              background:
                timePct < 28
                  ? 'linear-gradient(90deg, #FF2E93, #FF6B00)'
                  : `linear-gradient(90deg, ${accent}, #00F5FF)`,
              boxShadow: `0 0 12px ${accent}`,
            }}
          />
        </div>
      )}

      {/* Main Content */}
      <div>{children}</div>

      {/* Footer Actions */}
      <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row sm:flex-wrap">
        <div className="flex w-full justify-center gap-2 sm:w-auto sm:justify-start">
          <JellyButton variant="cyan" size="sm" className="flex-1 sm:flex-none" onClick={() => go('/arcade')}>
            Back to Arcade
          </JellyButton>
          <JellyButton variant="ghost" size="sm" className="flex-1 sm:flex-none" onClick={() => go('/')}>
            Home
          </JellyButton>
        </div>
        <BgControls compact hideMode />
      </div>
    </motion.div>
  );
}
