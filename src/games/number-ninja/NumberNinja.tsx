import { useEffect, useState } from 'react';
import GameShell from '../../components/common/GameShell';
import JellyButton from '../../components/common/JellyButton';
import { DIFFICULTY, type Difficulty } from '../../data/difficulty';
import { fireConfetti } from '../../engine/confetti';
import { sfx } from '../../engine/sound';
import { usePlayer } from '../../store/playerStore';

interface Question {
  prompt: string;
  answer: number;
  options: number[];
}

function makeQuestion(diff: Difficulty, index: number): Question {
  const mode = Math.random();
  let prompt = '';
  let answer = 0;

  if (mode < 0.35) {
    const a = (diff === 'easy' ? 4 : 8) + Math.floor(Math.random() * (diff === 'hard' ? 35 : 18));
    const b = (diff === 'easy' ? 2 : 5) + Math.floor(Math.random() * (diff === 'hard' ? 20 : 12));
    prompt = `${a} + ${b} × 2 = ?`;
    answer = a + b * 2;
  } else if (mode < 0.7) {
    const a = 3 + Math.floor(Math.random() * (diff === 'easy' ? 9 : diff === 'medium' ? 14 : 18));
    const b = 2 + Math.floor(Math.random() * (diff === 'easy' ? 8 : 13));
    prompt = `${a} × ${b} = ?`;
    answer = a * b;
  } else {
    const start = 2 + Math.floor(Math.random() * 8);
    const step = 2 + Math.floor(Math.random() * (diff === 'easy' ? 4 : 7));
    const seq = [start, start + step, start + step * 2, start + step * 3];
    answer = start + step * 4 + (diff === 'hard' && index > 3 ? 2 : 0);
    if (diff === 'hard' && index > 3) {
      const sq = 2 + Math.floor(Math.random() * 7);
      prompt = `${sq}², ${sq + 1}², ${sq + 2}², ?`;
      answer = (sq + 3) * (sq + 3);
    } else {
      prompt = `${seq.join(', ')}, ?`;
    }
  }

  const opts = new Set<number>([answer]);
  while (opts.size < 4) {
    const delta = (Math.floor(Math.random() * 6) + 1) * (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.3 ? 2 : 1);
    const candidate = answer + delta;
    if (candidate >= 0) opts.add(candidate);
  }
  return {
    prompt,
    answer,
    options: [...opts].sort(() => Math.random() - 0.5),
  };
}

export default function NumberNinja() {
  const { difficulty, reward, recordGame, shiftPalette } = usePlayer();
  const d = DIFFICULTY[difficulty];
  const targetCount = 8;

  const [step, setStep] = useState(0);
  const [q, setQ] = useState<Question>(() => makeQuestion(difficulty, 0));
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [msg, setMsg] = useState('Slice the right answer fast to build a fever streak!');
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
      setMsg(`Time's up! You solved ${step}/${targetCount}.`);
    }
  }, [now, endTime, status, step]);

  const choose = (val: number) => {
    if (status !== 'playing') return;
    if (val === q.answer) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const pts = Math.round((45 + nextStreak * 15) * d.multiplier);
      const total = score + pts;
      setScore(total);
      sfx.correct();

      if (step + 1 >= targetCount) {
        const bonus = Math.round((90 + left * 3) * d.multiplier);
        const finalScore = total + bonus;
        setScore(finalScore);
        reward(bonus, 30, true);
        shiftPalette();
        sfx.victory();
        fireConfetti({ intensity: 'grand' });
        recordGame('number-ninja', finalScore, true);
        setStatus('won');
        setMsg(`NINJA MASTERED! +${bonus} bonus XP & +30 coins!`);
      } else {
        if (nextStreak % 3 === 0) {
          fireConfetti({ intensity: 'small' });
          shiftPalette();
        }
        const nextStep = step + 1;
        setStep(nextStep);
        setQ(makeQuestion(difficulty, nextStep));
        setMsg(`Sharp slice! +${pts} pts${nextStreak > 1 ? ` (🔥 x${nextStreak})` : ''}`);
      }
    } else {
      sfx.wrong();
      setStreak(0);
      setMsg(`Miss! It was ${q.answer}. Stay sharp!`);
      setQ(makeQuestion(difficulty, step));
    }
  };

  const restart = () => {
    setStep(0);
    setStreak(0);
    setScore(0);
    setQ(makeQuestion(difficulty, 0));
    setEndTime(Date.now() + d.seconds * 1000);
    setNow(Date.now());
    setStatus('playing');
    setMsg('Slice the right answer fast to build a fever streak!');
  };

  return (
    <GameShell
      title="NUMBER NINJA"
      subtitle="Rapid-fire math & sequences"
      accent="#39FF14"
      levelLabel={`Q ${Math.min(step + 1, targetCount)}/${targetCount}`}
      secondsLeft={status === 'playing' ? left : undefined}
      maxSeconds={d.seconds}
      score={score}
      streak={streak}
    >
      <div className="nmv-glass flex flex-col items-center gap-6 rounded-[32px] p-6 sm:p-9">
        <p className="text-center text-sm font-medium text-white/80">{msg}</p>

        <div className="w-full rounded-2xl border border-[#39FF14]/45 bg-[#06130b]/80 px-3 py-6 text-center font-display text-[clamp(1.75rem,8vw,3.75rem)] tracking-wider text-[#39FF14] shadow-[0_0_28px_rgba(57,255,20,0.2)] sm:py-8">
          {q.prompt}
        </div>

        {status === 'playing' && (
          <div className="grid w-full max-w-lg grid-cols-2 gap-3 sm:gap-4">
            {q.options.map((opt) => (
              <JellyButton
                key={opt}
                variant="ghost"
                size="lg"
                className="h-16 border-[#39FF14]/50 font-display text-xl hover:border-[#39FF14] hover:bg-[#39FF14]/20 sm:h-20 sm:text-2xl"
                onClick={() => choose(opt)}
              >
                {opt}
              </JellyButton>
            ))}
          </div>
        )}

        {(status === 'won' || status === 'lost') && (
          <JellyButton variant="lime" size="lg" onClick={restart}>
            Play Again
          </JellyButton>
        )}
      </div>
    </GameShell>
  );
}
