import { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import ConfettiOverlay from './components/effects/ConfettiOverlay';
import ToastLayer from './components/common/ToastLayer';
import BackgroundScene from './components/three/BackgroundScene';
import LandingPage from './pages/LandingPage';
import OnboardingPage from './pages/OnboardingPage';
import ArcadePage from './pages/ArcadePage';

// Lazy-load every game module for optimal bundle splitting & fast initial load
const RiddleQuest = lazy(() => import('./games/riddle-quest/RiddleQuest'));
const MindMaze = lazy(() => import('./games/mind-maze/MindMaze'));
const MemoryRush = lazy(() => import('./games/memory-rush/MemoryRush'));
const PatternBreaker = lazy(() => import('./games/pattern-breaker/PatternBreaker'));
const CipherLab = lazy(() => import('./games/cipher-lab/CipherLab'));
const NumberNinja = lazy(() => import('./games/number-ninja/NumberNinja'));
const WordWizard = lazy(() => import('./games/word-wizard/WordWizard'));
const LogicLock = lazy(() => import('./games/logic-lock/LogicLock'));

function GameLoader() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-purple-500/30 border-t-[#00F5FF]" />
      <p className="font-display text-sm tracking-widest text-cyan">Loading Arena...</p>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <BackgroundScene />
      <ConfettiOverlay />
      <ToastLayer />
      <main
        className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-[1120px] flex-col justify-center px-3.5 py-4 sm:px-6 sm:py-6"
        style={{
          paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
          paddingTop: 'max(1rem, env(safe-area-inset-top))',
        }}
      >
        <Suspense fallback={<GameLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/start" element={<OnboardingPage />} />
            <Route path="/arcade" element={<ArcadePage />} />
            <Route path="/riddle-quest" element={<RiddleQuest />} />
            <Route path="/mind-maze" element={<MindMaze />} />
            <Route path="/memory-rush" element={<MemoryRush />} />
            <Route path="/pattern-breaker" element={<PatternBreaker />} />
            <Route path="/cipher-lab" element={<CipherLab />} />
            <Route path="/number-ninja" element={<NumberNinja />} />
            <Route path="/word-wizard" element={<WordWizard />} />
            <Route path="/logic-lock" element={<LogicLock />} />
          </Routes>
        </Suspense>
      </main>
    </HashRouter>
  );
}
