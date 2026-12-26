import { BG_MODES, PALETTES } from '../../data/themes';
import { sfx } from '../../engine/sound';
import { usePlayer } from '../../store/playerStore';

export function BgModeButton({ className = '' }: { className?: string }) {
  const bgMode = usePlayer((s) => s.bgMode);
  const cycleBgMode = usePlayer((s) => s.cycleBgMode);
  const paletteIndex = usePlayer((s) => s.paletteIndex);

  const modeLabel = BG_MODES.find((m) => m.id === bgMode)?.label || 'Neon Grid';
  const pal = PALETTES[paletteIndex % PALETTES.length];

  return (
    <button
      type="button"
      onClick={() => {
        sfx.click();
        cycleBgMode();
      }}
      className={`shrink-0 rounded-full border border-purple-400/55 bg-[#150a2c]/30 px-3.5 py-2 text-xs font-semibold text-white/95 backdrop-blur-[2px] transition hover:border-cyan-400 hover:text-white ${className}`}
      title="Switch 3D background animation"
    >
      3D: <span style={{ color: pal.accent }}>{modeLabel}</span>
    </button>
  );
}

export default function BgControls({
  compact = false,
  hideMode = false,
}: {
  compact?: boolean;
  hideMode?: boolean;
}) {
  const paletteIndex = usePlayer((s) => s.paletteIndex);
  const shiftPalette = usePlayer((s) => s.shiftPalette);
  const autoCycleBg = usePlayer((s) => s.autoCycleBg);
  const toggleAutoCycleBg = usePlayer((s) => s.toggleAutoCycleBg);
  const reducedFx = usePlayer((s) => s.reducedFx);
  const toggleReducedFx = usePlayer((s) => s.toggleReducedFx);

  const pal = PALETTES[paletteIndex % PALETTES.length];

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {!hideMode && <BgModeButton className="py-1.5" />}
      <button
        type="button"
        onClick={() => {
          sfx.click();
          shiftPalette();
        }}
        className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/50 bg-[#150a2c]/30 px-3.5 py-1.5 text-xs font-semibold text-white/95 backdrop-blur-[2px] transition hover:border-pink-400 hover:text-white"
        title="Shift neon color palette"
      >
        <span
          className="h-2.5 w-2.5 rounded-full"
          style={{ background: pal.primary, boxShadow: `0 0 8px ${pal.primary}` }}
        />
        {pal.name}
      </button>
      {!compact && (
        <>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              toggleAutoCycleBg();
            }}
            className="rounded-full border border-purple-400/45 bg-[#150a2c]/30 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-[2px] transition hover:text-white"
            title="Auto-shift background colors"
          >
            Auto-color: {autoCycleBg ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              toggleReducedFx();
            }}
            className="rounded-full border border-purple-400/45 bg-[#150a2c]/30 px-3 py-1.5 text-xs font-medium text-white/85 backdrop-blur-[2px] transition hover:text-white"
            title="Toggle performance Lite FX mode"
          >
            FX: {reducedFx ? 'Lite' : 'Full'}
          </button>
        </>
      )}
    </div>
  );
}
