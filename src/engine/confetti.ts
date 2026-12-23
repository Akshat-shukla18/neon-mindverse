type ConfettiDetail = {
  intensity?: 'small' | 'medium' | 'grand';
  originX?: number;
  originY?: number;
  colors?: string[];
};

const EVENT_NAME = 'nmv-confetti';

export function fireConfetti(detail: ConfettiDetail = {}) {
  window.dispatchEvent(new CustomEvent<ConfettiDetail>(EVENT_NAME, { detail }));
}

export function onConfetti(handler: (detail: ConfettiDetail) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<ConfettiDetail>).detail || {});
  window.addEventListener(EVENT_NAME, listener);
  return () => window.removeEventListener(EVENT_NAME, listener);
}
