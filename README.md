# Neon Mindverse — 3D Arcade

A neon retro-futuristic 3D brain-game arcade built with React, TypeScript, Tailwind CSS, Framer Motion, Zustand, and Three.js (`@react-three/fiber`).

## Features
- **Multi-Mode 3D Background** with 5 live animations (`Neon Grid`, `Warp Tunnel`, `Aurora Wave`, `Crystal Orbit`, `Prism Matrix`), floating 3D geometric shapes, starfield, mouse parallax, and smooth auto-shifting neon color palettes.
- **Confetti Celebrations**: Canvas 2D neon confetti bursts on every cleared riddle/round and grand multi-wave fireworks on game completion.
- **Landing Page + 3D Hero**: Interactive 3D Treasure Chest with orbiting lock rings.
- **Onboarding**: Nickname picker (with random name generator) and 3 difficulty tiers (`Rookie Explorer`, `Mind Hacker`, `Brain Destroyer`).
- **3D Arcade Lobby**: Arch-portal 4×2 game grid with 3D mouse-tilt hover glows, top HUD pill bar, achievements tracker, and sound/theme/FX controls.
- **All 8 Playable Games**:
  1. **Riddle Quest** — 5-lock 3D treasure chest riddles with confetti on every lock clear
  2. **Mind Maze** — Procedural solvable neon DFS maze with energy orbs
  3. **Memory Rush** — 3D card-flip memory matcher with combo streaks
  4. **Pattern Breaker** — Musical Simon-style neon pad sequence
  5. **Cipher Lab** — Caesar (with live decoder slider), Reverse, A1Z26, and Atbash ciphers
  6. **Number Ninja** — Rapid-fire math and sequence challenge
  7. **Word Wizard** — Interactive neon anagram unscrambler
  8. **Logic Lock** — Mastermind-style digit vault cracker
- **Progression & Audio**: Persistent XP, coins, rank tiers, 13 achievements with toast notifications, and procedural Web Audio sound effects.
- **Performance Optimization**: Lazy-loaded game routes, manual Vite vendor/Three/Motion chunks, zero per-frame allocations in `useFrame`, tab-visibility pausing, Lite FX toggle, and `prefers-reduced-motion` support.

## Run Locally
```bash
npm install
npm run dev
```
Build for production:
```bash
npm run build
```
