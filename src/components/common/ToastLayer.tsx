import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { usePlayer } from '../../store/playerStore';

export default function ToastLayer() {
  const toasts = usePlayer((s) => s.toasts);
  const dismissToast = usePlayer((s) => s.dismissToast);

  useEffect(() => {
    if (toasts.length === 0) return;
    const latest = toasts[toasts.length - 1];
    const id = setTimeout(() => dismissToast(latest.id), 3600);
    return () => clearTimeout(id);
  }, [toasts, dismissToast]);

  return (
    <div
      className="pointer-events-none fixed left-3 right-3 top-3 z-[60] flex flex-col gap-2 sm:left-auto sm:right-4 sm:top-4 sm:max-w-xs"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            className="pointer-events-auto cursor-pointer rounded-2xl border px-4 py-3 backdrop-blur-xl"
            style={{
              background: 'rgba(18, 9, 38, 0.88)',
              borderColor: t.accent,
              boxShadow: `0 0 22px ${t.accent}66`,
            }}
            onClick={() => dismissToast(t.id)}
          >
            <div className="font-display text-xs tracking-wide" style={{ color: t.accent }}>
              {t.title}
            </div>
            <div className="mt-0.5 text-xs text-white/85">{t.subtitle}</div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
