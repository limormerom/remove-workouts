/** A slash after a word, so per-side reps (8/8) and rep schemes stay whole. */
const ALTERNATIVE_PATTERN = /(?<=[a-z]{2}\)?)\s*\/\s*(?=.*[a-z]{2})/i;

/** Not an exercise by itself: the equipment in "KB/DB Swing". */
const EQUIPMENT_PATTERN = /^[\d\s./]*(?:bb|db|kb)$/i;

/** Not an exercise by itself: the side in "10 Reps/Side". */
const PER_SIDE_PATTERN = /^(?:each\s+)?(?:side|leg|arm|hand)$/i;

const isExerciseName = (name: string): boolean =>
  !EQUIPMENT_PATTERN.test(name.trim()) && !PER_SIDE_PATTERN.test(name.trim());

/** "8 Pull Ups / Ring Row" -> ["8 Pull Ups", "Ring Row"] */
export const splitAlternatives = (text: string): string[] => {
  const names = text.split(ALTERNATIVE_PATTERN);

  return names.every(isExerciseName) ? names : [text];
};
