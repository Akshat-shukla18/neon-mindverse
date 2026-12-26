import { motion } from 'framer-motion';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import BgControls, { BgModeButton } from '../components/common/BgControls';
import JellyButton from '../components/common/JellyButton';
import { DIFFICULTY } from '../data/difficulty';
import { ACHIEVEMENTS, GAMES, type GameMeta, getRankProgress, getRankTitle } from '../data/games';
import { usePlayer } from '../store/playerStore';

interface ArchCardProps {
  game: GameMeta;
  featured: boolean;
  difficultyTitle: string;
  bestScore: number;
  wins: number;
  onEnter: () => void;
  onHover: () => void;
}

function ArchCard({ game, featured, difficultyTitle, bestScore, wins, onEnter, onHover }: ArchCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const isTop = game.row === 1;

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 10, ry: px * 12 });
  };

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseEnter={onHover}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      onClick={onEnter}
      animate={{ rotateX: tilt.rx, rotateY: tilt.ry, scale: featured ? 1.03 : 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      style={{
        transformPerspective: 900,
        background: featured
          ? `radial-gradient(ellipse at 50% 42%, ${game.accent}78 0%, ${game.accent}36 55%, rgba(28, 10, 44, 0.24) 100%)`
          : 'rgba(18, 9, 36, 0.18)',
        borderColor: featured ? game.accent : 'rgba(168, 85, 247, 0.68)',
        backdropFilter: 'blur(6px) saturate(135%)',
        WebkitBackdropFilter: 'blur(6px) saturate(135%)',
        boxShadow: featured
          ? `0 0 28px ${game.glow}, 0 0 54px ${game.accent}36, inset 0 0 24px ${game.accent}40`
          : 'inset 0 0 18px rgba(157, 0, 255, 0.08)',
      }}
      className={`group relative flex cursor-pointer flex-col items-center justify-center border-2 px-3 text-center backdrop-blur-md transition-colors duration-300 select-none sm:px-4 ${
        isTop
          ? 'nmv-arch-top min-h-[196px] py-5 sm:min-h-[252px] sm:py-8 lg:min-h-[268px]'
          : 'nmv-arch-compact min-h-[132px] py-4 sm:min-h-[156px] sm:py-5'
      }`}
    >
      <h2
        className={`font-display tracking-wide transition-colors duration-200 ${
          isTop ? 'text-[13px] sm:text-base lg:text-[18px]' : 'text-[12px] sm:text-sm lg:text-[15px]'
        }`}
        style={{
          color: featured ? '#FFFFFF' : 'rgba(196, 181, 210, 0.68)',
          textShadow: featured ? `0 0 14px ${game.accent}` : 'none',
        }}
      >
        {game.title}
      </h2>

      {isTop ? (
        <>
          <p className={`mt-2.5 text-xs sm:text-[13px] ${featured ? 'text-white/95' : 'text-white/55'}`}>
            {game.subtitle}
          </p>
          <p className={`mt-0.5 text-xs sm:text-[13px] ${featured ? 'text-white/90' : 'text-white/45'}`}>
            {difficultyTitle}.
          </p>
          <p className={`mt-0.5 text-xs font-semibold sm:text-[13px] ${featured ? 'text-white' : 'text-white/50'}`}>
            {bestScore > 0 ? `Best score: ${bestScore}` : wins > 0 ? `Cleared ${wins}x` : 'Ready to play'}
          </p>
          <div className="mt-4">
            <JellyButton
              variant={featured ? 'pink' : 'ghost'}
              size="sm"
              style={
                featured
                  ? {
                      background: `linear-gradient(180deg, #ff79be 0%, ${game.accent} 100%)`,
                      boxShadow: `0 0 22px ${game.glow}`,
                      color: '#1b0518',
                    }
                  : undefined
              }
              onClick={(e) => {
                e.stopPropagation();
                onEnter();
              }}
            >
              Play
            </JellyButton>
          </div>
        </>
      ) : (
        <>
          <p className={`mt-1.5 text-[11px] sm:text-xs ${featured ? 'text-white/90' : 'text-white/50'}`}>
            {bestScore > 0 ? `Best score: ${bestScore}` : game.subtitle}
          </p>
          {featured ? (
            <div className="mt-3">
              <JellyButton
                variant="pink"
                size="sm"
                style={{
                  background: `linear-gradient(180deg, #ffffff22, ${game.accent})`,
                  boxShadow: `0 0 18px ${game.glow}`,
                  color: '#0e041a',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onEnter();
                }}
              >
                Play
              </JellyButton>
            </div>
          ) : (
            <span className="mt-2 rounded-full border border-purple-500/35 bg-purple-950/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
              {wins > 0 ? `Won ${wins}x` : 'Playable'}
            </span>
          )}
        </>
      )}
    </motion.div>
  );
}

export default function ArcadePage() {
  const p = usePlayer();
  const go = useNavigate();
  const [activeId, setActiveId] = useState<string>('riddle-quest');

  if (!p.nick) return <Navigate to="/start" replace />;

  const d = DIFFICULTY[p.difficulty];
  const rank = getRankTitle(p.xp);
  const progress = getRankProgress(p.xp);
  const topGames = GAMES.filter((g) => g.row === 1);
  const bottomGames = GAMES.filter((g) => g.row === 2);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="mx-auto flex w-full max-w-[980px] flex-col gap-5 py-2"
    >
      {/* Top Player HUD Pill Bar — matching reference screenshot */}
      <header className="nmv-glass flex flex-col gap-3 rounded-[28px] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:rounded-[40px] sm:px-6 sm:py-4">
        <div className="flex items-center justify-between gap-2 sm:justify-start">
          <BgModeButton />
          <JellyButton variant={p.soundOn ? 'green' : 'red'} size="sm" className="px-4 py-2 sm:hidden" onClick={p.toggleSound}>
            {p.soundOn ? 'Sound on' : 'Sound off'}
          </JellyButton>
        </div>
        <div className="grid flex-1 grid-cols-2 items-center gap-x-3 gap-y-1.5 text-xs sm:flex sm:flex-wrap sm:justify-evenly sm:gap-x-4 sm:gap-y-2 sm:px-2 sm:text-[15px]">
          <span className="truncate font-bold tracking-wide text-white">{p.nick}</span>
          <div className="flex items-center justify-end gap-2 sm:justify-start">
            <span className="text-white/90">{rank}</span>
            <div
              className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-white/15 md:block"
              title={`${progress.pct}% to ${progress.next || 'Max'}`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#FF2E93] to-[#00F5FF]"
                style={{ width: `${progress.pct}%` }}
              />
            </div>
          </div>
          <span className="tabular-nums text-white/90">{p.xp} XP</span>
          <span className="text-right tabular-nums text-white/90 sm:text-left">{p.coins} coins</span>
          <span className="col-span-2 tabular-nums text-cyan sm:col-span-1 sm:text-white/90">
            {p.levelsWon} levels won
          </span>
        </div>
        <JellyButton variant={p.soundOn ? 'green' : 'red'} size="sm" className="hidden shrink-0 py-2.5 sm:inline-flex sm:min-w-[116px]" onClick={p.toggleSound}>
          {p.soundOn ? 'Sound on' : 'Sound off'}
        </JellyButton>
      </header>

      {/* Row 1: 4 Tall Arcade Portal Arches (2x2 on phones, 4 across on desktop) */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {topGames.map((g) => (
          <ArchCard
            key={g.id}
            game={g}
            featured={activeId === g.id}
            difficultyTitle={d.title}
            bestScore={p.games[g.id]?.bestScore || (g.id === 'riddle-quest' ? p.best : 0)}
            wins={p.games[g.id]?.wins || 0}
            onHover={() => setActiveId(g.id)}
            onEnter={() => go(g.route)}
          />
        ))}
      </section>

      {/* Row 2: 4 Compact Arcade Portal Arches */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {bottomGames.map((g) => (
          <ArchCard
            key={g.id}
            game={g}
            featured={activeId === g.id}
            difficultyTitle={d.title}
            bestScore={p.games[g.id]?.bestScore || 0}
            wins={p.games[g.id]?.wins || 0}
            onHover={() => setActiveId(g.id)}
            onEnter={() => go(g.route)}
          />
        ))}
      </section>

      {/* Achievements Glass Bar */}
      <section className="nmv-glass rounded-[32px] px-6 py-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm tracking-wider text-white sm:text-base">ACHIEVEMENTS</h2>
          <span className="text-xs font-semibold text-cyan">
            {p.achievements.length} / {ACHIEVEMENTS.length} unlocked
          </span>
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs sm:text-sm">
          {ACHIEVEMENTS.map((a, idx) => {
            const unlocked = p.achievements.includes(a.id);
            return (
              <span
                key={a.id}
                title={a.desc}
                className={
                  unlocked
                    ? 'font-semibold text-white drop-shadow-[0_0_8px_rgba(0,245,255,0.65)]'
                    : 'text-white/45'
                }
              >
                {unlocked ? '★ ' : ''}
                {a.title}
                {idx < ACHIEVEMENTS.length - 1 ? ',' : ''}
              </span>
            );
          })}
        </div>
      </section>

      {/* Bottom Action Bar — matching reference screenshot */}
      <footer className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row sm:flex-wrap sm:gap-4">
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
          <JellyButton variant="lavender" size="md" className="w-full sm:w-auto" onClick={() => go('/start')}>
            Change name or difficulty
          </JellyButton>
          <JellyButton variant="cyan" size="md" className="w-full sm:w-auto" onClick={() => go('/')}>
            Home
          </JellyButton>
        </div>
        <BgControls hideMode />
      </footer>
    </motion.div>
  );
}
