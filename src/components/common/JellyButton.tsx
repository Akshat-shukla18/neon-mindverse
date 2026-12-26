import { motion, type HTMLMotionProps } from 'framer-motion';
import { sfx } from '../../engine/sound';

export type JellyVariant = 'pink' | 'lavender' | 'cyan' | 'lime' | 'green' | 'red' | 'ghost';

const VARIANT_CLASSES: Record<JellyVariant, string> = {
  pink: 'bg-gradient-to-b from-[#FF5CAE] to-[#FF2E93] text-[#1A0415] shadow-[0_0_24px_rgba(255,46,147,0.75)] hover:shadow-[0_0_34px_rgba(255,46,147,0.95)]',
  lavender:
    'bg-gradient-to-b from-[#EFE3FF] to-[#CEB2FF] text-[#1B0A35] shadow-[0_0_24px_rgba(196,155,255,0.68)] hover:shadow-[0_0_32px_rgba(216,180,254,0.9)]',
  cyan: 'bg-gradient-to-b from-[#6EFBFF] to-[#00E5F5] text-[#051822] shadow-[0_0_24px_rgba(0,245,255,0.68)] hover:shadow-[0_0_34px_rgba(0,245,255,0.95)]',
  lime: 'bg-gradient-to-b from-[#DBFF4D] to-[#B8F200] text-[#101800] shadow-[0_0_24px_rgba(204,255,0,0.68)] hover:shadow-[0_0_34px_rgba(204,255,0,0.95)]',
  green:
    'bg-gradient-to-b from-[#86EFAC] to-[#22C55E] text-[#052E16] shadow-[0_0_22px_rgba(74,222,128,0.68)] hover:shadow-[0_0_32px_rgba(74,222,128,0.95)]',
  red:
    'bg-gradient-to-b from-[#FECACA] to-[#FCA5A5] text-[#450A0A] shadow-[0_0_22px_rgba(252,165,165,0.65)] hover:shadow-[0_0_32px_rgba(248,113,113,0.9)]',
  ghost:
    'border border-purple-500/50 bg-[#170b30]/75 text-white hover:border-[#00F5FF] hover:bg-[#24114a]/85 shadow-[0_0_16px_rgba(157,0,255,0.28)]',
};

interface JellyButtonProps extends HTMLMotionProps<'button'> {
  variant?: JellyVariant;
  size?: 'sm' | 'md' | 'lg';
}

export default function JellyButton({
  className = '',
  variant = 'pink',
  size = 'md',
  onClick,
  ...props
}: JellyButtonProps) {
  const sizeClass =
    size === 'sm' ? 'px-5 py-2 text-sm' : size === 'lg' ? 'px-9 py-3.5 text-lg' : 'px-7 py-2.5 text-[15px]';

  return (
    <motion.button
      whileHover={props.disabled ? undefined : { scale: 1.05, y: -1 }}
      whileTap={props.disabled ? undefined : { scaleX: 0.94, scaleY: 0.88 }}
      transition={{ type: 'spring', stiffness: 420, damping: 14 }}
      onClick={(e) => {
        if (!props.disabled) sfx.click();
        onClick?.(e);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold tracking-wide transition-shadow cursor-pointer select-none disabled:cursor-not-allowed disabled:opacity-40 ${sizeClass} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
