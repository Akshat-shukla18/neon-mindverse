import { motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BgControls, { BgModeButton } from '../components/common/BgControls';
import JellyButton from '../components/common/JellyButton';
import { DIFFICULTY, type Difficulty } from '../data/difficulty';
import { fireConfetti } from '../engine/confetti';
import { sfx } from '../engine/sound';
import { usePlayer } from '../store/playerStore';

const NAMES = [
  'PuzzleNinja',
  'NeonBrain',
  'CipherKing',
  'MindBlaster',
  'LogicWizard',
  'QuantumFox',
  'VoltRunner',
  'CyberSpark',
];

export default function OnboardingPage() {
  const p = usePlayer();
  const go = useNavigate();
  const [nick, setNick] = useState(p.nick);
  const [diff, setDiff] = useState<Difficulty>(p.difficulty);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const cleaned = nick.trim();
    if (!cleaned) return;
    p.setup(cleaned, diff);
    fireConfetti({ intensity: 'small', originY: 0.55 });
    go('/arcade');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="mx-auto w-full max-w-2xl"
    >
      <div className="mb-3 flex w-full items-center justify-between gap-2 rounded-full border border-purple-400/45 bg-[#120829]/20 px-3 py-2 backdrop-blur-md sm:mb-4 sm:px-5">
        <BgModeButton className="px-3 py-1.5 text-[11px] sm:px-3.5 sm:text-xs" />
        <JellyButton type="button" variant={p.soundOn ? 'green' : 'red'} size="sm" onClick={p.toggleSound}>
          {p.soundOn ? 'Sound on' : 'Sound off'}
        </JellyButton>
      </div>

      <form
        onSubmit={handleSubmit}
        className="nmv-glass rounded-[28px] border-2 border-purple-500/60 p-5 sm:rounded-[36px] sm:p-9"
      >
        <div className="mb-5 sm:mb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan sm:text-xs">Player Onboarding</p>
          <h1 className="mt-1 text-2xl text-white sm:text-4xl">Choose your identity</h1>
        </div>

        <label className="block text-sm font-semibold text-white/85" htmlFor="nmv-nick">
          Nickname
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="nmv-nick"
            className="nmv-input flex-1 text-base font-semibold tracking-wide"
            placeholder="Enter your arcade tag..."
            maxLength={18}
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            autoFocus
          />
          <JellyButton
            type="button"
            variant="lavender"
            onClick={() => setNick(NAMES[Math.floor(Math.random() * NAMES.length)])}
          >
            Random name
          </JellyButton>
        </div>

        <div className="mt-7">
          <p className="text-sm font-semibold text-white/85">Select Difficulty</p>
          <div className="mt-3 grid gap-3.5 sm:grid-cols-3">
            {(Object.keys(DIFFICULTY) as Difficulty[]).map((k) => {
              const d = DIFFICULTY[k];
              const active = k === diff;
              return (
                <motion.button
                  key={k}
                  type="button"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  aria-pressed={active}
                  onClick={() => {
                    sfx.click();
                    setDiff(k);
                  }}
                  className="rounded-[28px] border-2 p-4 text-left transition-all"
                  style={{
                    borderColor: active ? d.color : 'rgba(157, 0, 255, 0.35)',
                    background: active
                      ? `radial-gradient(circle at 50% 20%, ${d.color}42, rgba(18, 9, 36, 0.34))`
                      : 'rgba(14, 7, 30, 0.24)',
                    boxShadow: active ? `0 0 26px ${d.color}55` : 'none',
                  }}
                >
                  <div className="font-display text-sm" style={{ color: active ? '#fff' : d.color }}>
                    {d.title}
                  </div>
                  <p className="mt-1.5 text-xs text-white/75">{d.tagline}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white">{d.seconds}s</span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-white">{d.attempts} tries</span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5" style={{ color: d.color }}>
                      {d.multiplier}x XP
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="mt-7 flex flex-col-reverse items-stretch justify-between gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
          <JellyButton type="button" variant="cyan" onClick={() => go('/')}>
            Home
          </JellyButton>
          <JellyButton type="submit" variant="pink" size="lg" disabled={!nick.trim()}>
            Enter the Arcade
          </JellyButton>
        </div>
      </form>

      <div className="mt-5">
        <BgControls hideMode />
      </div>
    </motion.div>
  );
}
