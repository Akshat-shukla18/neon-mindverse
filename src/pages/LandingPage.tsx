import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import BgControls, { BgModeButton } from '../components/common/BgControls';
import JellyButton from '../components/common/JellyButton';
import TreasureChest from '../components/three/TreasureChest';
import { GAMES } from '../data/games';
import { fireConfetti } from '../engine/confetti';
import { usePlayer } from '../store/playerStore';

export default function LandingPage() {
  const go = useNavigate();
  const nick = usePlayer((s) => s.nick);
  const xp = usePlayer((s) => s.xp);
  const soundOn = usePlayer((s) => s.soundOn);
  const toggleSound = usePlayer((s) => s.toggleSound);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center py-4 text-center">
      {/* Top minimal transparent bar */}
      <div className="mb-3 flex w-full items-center justify-between gap-2 rounded-full border border-purple-400/45 bg-transparent px-3 py-2 sm:mb-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <BgModeButton className="px-3 py-1.5 text-[11px] sm:px-3.5 sm:text-xs" />
          <span className="hidden truncate font-display text-xs tracking-[0.2em] text-cyan sm:inline sm:text-sm">
            NEON MINDVERSE
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {nick && (
            <span className="hidden text-xs text-white/75 md:inline">
              {nick} · {xp} XP
            </span>
          )}
          <JellyButton
            variant={soundOn ? 'green' : 'red'}
            size="sm"
            className="px-3.5 py-1.5 text-xs sm:px-5 sm:py-2 sm:text-sm"
            onClick={toggleSound}
          >
            {soundOn ? 'Sound on' : 'Sound off'}
          </JellyButton>
        </div>
      </div>

      {/* 3D Hero Treasure Chest */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, type: 'spring', stiffness: 120 }}
        className="w-full max-w-xl"
      >
        <TreasureChest heightClass="h-52 sm:h-72 md:h-80" locksCleared={0} open={false} />
      </motion.div>

      {/* Hero Typography */}
      <motion.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="mt-1 bg-gradient-to-r from-[#FF5CAE] via-[#FFFFFF] to-[#00F5FF] bg-clip-text text-[clamp(2.1rem,9vw,4.5rem)] leading-[1.08] tracking-wide text-transparent drop-shadow-[0_0_28px_rgba(255,46,147,0.55)]"
      >
        Neon Mindverse
      </motion.h1>

      <motion.h2
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        className="mt-3 text-lg tracking-widest text-lime sm:text-2xl"
      >
        Your brain. Your rules.
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="mt-3 max-w-xl text-sm text-white/80 sm:text-base"
      >
        Every puzzle unlocks a new neon dimension. Conquer 8 brain-bending 3D arcade games, trigger confetti
        explosions, and crack the five-lock treasure vault.
      </motion.p>

      {/* Primary CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.45 }}
        className="mt-6 flex w-full max-w-sm flex-col items-stretch justify-center gap-3 sm:mt-7 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4"
      >
        <JellyButton
          variant="pink"
          size="lg"
          onClick={() => {
            fireConfetti({ intensity: 'small', originY: 0.6 });
            go(nick ? '/arcade' : '/start');
          }}
        >
          {nick ? 'Enter the Arcade' : 'Start Playing'}
        </JellyButton>
        {nick && (
          <JellyButton variant="cyan" size="md" onClick={() => go('/start')}>
            Change Profile
          </JellyButton>
        )}
      </motion.div>

      {/* Game Preview Badges */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-2"
      >
        {GAMES.map((g) => (
          <span
            key={g.id}
            className="rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider backdrop-blur-[2px]"
            style={{
              borderColor: `${g.accent}88`,
              background: 'rgba(18, 9, 36, 0.16)',
              color: g.accent,
              textShadow: `0 0 10px ${g.accent}66`,
            }}
          >
            {g.title}
          </span>
        ))}
      </motion.div>

      {/* Live 3D Color Palette & FX Controls */}
      <div className="mt-7">
        <BgControls hideMode />
      </div>
    </div>
  );
}
