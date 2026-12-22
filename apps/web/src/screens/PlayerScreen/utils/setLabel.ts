const HEBREW_ORDINALS = [
  "ראשון",
  "שני",
  "שלישי",
  "רביעי",
  "חמישי",
  "שישי",
  "שביעי",
  "שמיני",
  "תשיעי",
  "עשירי",
];

export const getSetLabel = (round: number, rounds: number): string => {
  if (rounds > 1 && round === rounds) {
    return "סט אחרון";
  }
  const ordinal = HEBREW_ORDINALS[round - 1];
  if (!ordinal) {
    return `סט ${round}`;
  }

  return `סט ${ordinal}`;
};

export const getSetHint = (round: number, rounds: number): string => {
  if (rounds > 1 && round === rounds - 1) {
    return "הסט הבא – סט אחרון";
  }

  return "";
};
