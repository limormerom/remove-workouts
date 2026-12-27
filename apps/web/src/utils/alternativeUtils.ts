/** A slash after a word, so per-side reps (8/8) and rep schemes stay whole. */
const ALTERNATIVE_PATTERN = /(?<=[a-z]{2}\)?)\s*\/\s*(?=[^/]*[a-z]{2})/i;

/** "8 Pull Ups / Ring Row" -> ["8 Pull Ups", "Ring Row"] */
export const splitAlternatives = (text: string): string[] =>
  text.split(ALTERNATIVE_PATTERN);
