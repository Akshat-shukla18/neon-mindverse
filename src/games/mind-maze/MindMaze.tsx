import { useCallback, useEffect, useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import { DIFFICULTY } from '../../data/difficulty';
import { fireConfetti } from '../../engine/confetti';
import { sfx } from '../../engine/sound';
import { usePlayer } from '../../store/playerStore';

interface MazeData {
  size: number;
  walls: boolean[][];
  orbs: Set<string>;
}

function generateMaze(size: number): MazeData {
  const walls = Array.from({ length: size }, () => Array(size).fill(true));
  const dirs = [
    [0, -2],
    [2, 0],
    [0, 2],
    [-2, 0],
  ];
  const carve = (x: number, y: number) => {
    walls[y][x] = false;
    const shuffled = [...dirs].sort(() => Math.random() - 0.5);
    for (const [dx, dy] of shuffled) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx > 0 && nx < size - 1 && ny > 0 && ny < size - 1 && walls[ny][nx]) {
        walls[y + dy / 2][x + dx / 2] = false;
        carve(nx, ny);
      }
    }
  };
  carve(1, 1);
  walls[size - 2][size - 2] = false;

  // Scatter collectible energy orbs on open cells
  const orbs = new Set<string>();
  const targetOrbs = Math.max(3, Math.floor(size / 2));
  let tries = 0;
  while (orbs.size < targetOrbs && tries < 200) {
    tries++;
    const x = 1 + Math.floor(Math.random() * (size - 2));
    const y = 1 + Math.floor(Math.random() * (size - 2));
    if (!walls[y][x] && !(x === 1 && y === 1) && !(x === size - 2 && y === size - 2)) {
      orbs.add(`${x},${y}`);
    }
  }
  return { size, walls, orbs };
}

const FLOOR_SIZES = {
  easy: [7, 9, 11],
  medium: [9, 11, 13],
  hard: [11, 13, 15],
};

export default function MindMaze() {
  const { difficulty, reward, recordGame, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];
  const sizes = FLOOR_SIZES[difficulty];

  const [floor, setFloor] = useState(0);
  const [maze, setMaze] = useState<MazeData>(() => generateMaze(sizes[0]));
  const [pos, setPos] = useState({ x: 1, y: 1 });
  const [collected, setCollected] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [msg, setMsg] = useState('Reach the glowing portal! Collect energy orbs for bonus XP.');
  const [endTime, setEndTime] = useState(() => Date.now() + d.seconds * 1000);
  const [now, setNow] = useState(Date.now());

  const left = Math.max(0, Math.ceil((endTime - now) / 1000));

  useEffect(() => {
    if (status !== 'playing') return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status === 'playing' && now >= endTime) {
      sfx.gameOver();
      setStatus('lost');
      setMsg("Time's up! The neon grid sealed shut.");
    }
  }, [now, endTime, status]);

  const move = useCallback(
    (dx: number, dy: number) => {
      if (status !== 'playing') return;
      const nx = pos.x + dx;
      const ny = pos.y + dy;
      if (ny < 0 || ny >= maze.size || nx < 0 || nx >= maze.size || maze.walls[ny][nx]) {
        sfx.wrong();
        return;
      }
      sfx.click();
      setPos({ x: nx, y: ny });

      const key = `${nx},${ny}`;
      if (maze.orbs.has(key)) {
        const nextOrbs = new Set(maze.orbs);
        nextOrbs.delete(key);
        setMaze((m) => ({ ...m, orbs: nextOrbs }));
        setCollected((c) => c + 1);
        setScore((s) => s + 25);
        sfx.hint();
      }

      if (nx === maze.size - 2 && ny === maze.size - 2) {
        const bonus = Math.round((100 + left * 2 + collected * 20) * d.multiplier);
        const total = score + bonus;
        setScore(total);
        reward(bonus, 25, true);
        shiftPalette();
        const isLast = floor === sizes.length - 1;
        if (isLast) {
          sfx.victory();
          fireConfetti({ intensity: 'grand' });
          recordGame('mind-maze', total, true);
          setMsg(`MAZE CONQUERED! +${bonus} XP & +25 coins!`);
        } else {
          sfx.correct();
          fireConfetti({ intensity: 'medium' });
          setMsg(`Floor ${floor + 1} escaped! +${bonus} XP`);
        }
        setStatus('won');
      }
    },
    [status, pos, maze, left, collected, d.multiplier, score, reward, shiftPalette, floor, sizes.length, recordGame]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move(0, -1);
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') move(0, 1);
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-1, 0);
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(1, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const loadFloor = (nextFloor: number, resetScore = false) => {
    setFloor(nextFloor);
    setMaze(generateMaze(sizes[nextFloor]));
    setPos({ x: 1, y: 1 });
    setCollected(0);
    if (resetScore) setScore(0);
    setEndTime(Date.now() + d.seconds * 1000);
    setNow(Date.now());
    setStatus('playing');
    setMsg('Use arrow keys, WASD, or the neon pad below.');
  };

  return (
    <GameShell
      title="MIND MAZE"
      subtitle="Escape the shifting neon grid"
      accent="#CCFF00"
      levelLabel={`Floor ${floor + 1}/${sizes.length}`}
      secondsLeft={status === 'playing' ? left : undefined}
      maxSeconds={d.seconds}
      score={score}
    >
      <div className="nmv-glass flex flex-col items-center gap-5 rounded-[32px] p-5 sm:p-7">
        <p className="text-center text-sm font-medium text-white/85">{msg}</p>

        {/* Maze Grid — fluid responsive sizing so even 15x15 fits 360px phones */}
        <div
          className="grid w-full max-w-[440px] gap-0.5 rounded-2xl border border-lime/40 bg-[#090315]/85 p-2 shadow-[0_0_32px_rgba(204,255,0,0.18)] sm:gap-1 sm:p-3"
          style={{ gridTemplateColumns: `repeat(${maze.size}, minmax(0, 1fr))` }}
        >
          {maze.walls.map((row, y) =>
            row.map((isWall, x) => {
              const isPlayer = pos.x === x && pos.y === y;
              const isExit = x === maze.size - 2 && y === maze.size - 2;
              const hasOrb = maze.orbs.has(`${x},${y}`);
              return (
                <div
                  key={`${x}-${y}`}
                  className="flex aspect-square w-full items-center justify-center rounded-[4px] transition-all duration-150 sm:rounded-md"
                  style={{
                    background: isWall
                      ? 'linear-gradient(135deg, #2b0f54, #190935)'
                      : isExit
                        ? 'radial-gradient(circle, #00F5FF, #9D00FF)'
                        : 'rgba(255, 255, 255, 0.04)',
                    boxShadow: isExit
                      ? '0 0 14px #00F5FF'
                      : isWall
                        ? 'inset 0 0 4px rgba(157,0,255,0.35)'
                        : 'none',
                  }}
                >
                  {isPlayer && (
                    <div
                      className="h-[72%] w-[72%] rounded-full"
                      style={{ background: '#CCFF00', boxShadow: '0 0 14px #CCFF00' }}
                    />
                  )}
                  {!isPlayer && hasOrb && (
                    <div
                      className="h-[42%] w-[42%] animate-pulse rounded-full"
                      style={{ background: '#FF2E93', boxShadow: '0 0 10px #FF2E93' }}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* On-screen D-Pad */}
        {status === 'playing' && (
          <div className="grid grid-cols-3 gap-2">
            <div />
            <JellyButton variant="ghost" size="sm" onClick={() => move(0, -1)} aria-label="Move Up">
              ▲
            </JellyButton>
            <div />
            <JellyButton variant="ghost" size="sm" onClick={() => move(-1, 0)} aria-label="Move Left">
              ◀
            </JellyButton>
            <JellyButton variant="ghost" size="sm" onClick={() => move(0, 1)} aria-label="Move Down">
              ▼
            </JellyButton>
            <JellyButton variant="ghost" size="sm" onClick={() => move(1, 0)} aria-label="Move Right">
              ▶
            </JellyButton>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-3">
          {status === 'won' &&
            (floor < sizes.length - 1 ? (
              <JellyButton variant="lime" size="lg" onClick={() => loadFloor(floor + 1)}>
                Next Floor →
              </JellyButton>
            ) : (
              <JellyButton variant="lime" size="lg" onClick={() => loadFloor(0, true)}>
                Play Again
              </JellyButton>
            ))}
          {status === 'lost' && (
            <JellyButton variant="pink" onClick={() => loadFloor(floor)}>
              Retry Floor
            </JellyButton>
          )}
        </div>
      </div>
    </GameShell>
  );
}
