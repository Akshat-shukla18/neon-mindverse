export const levelXp = (
  level: number,
  secondsLeft: number,
  attemptsLeft: number,
  penalty: number,
  multiplier = 1
): number => Math.round(Math.max(15, (100 + secondsLeft * 1.5 + attemptsLeft * 12 + level * 20 - penalty) * multiplier));
