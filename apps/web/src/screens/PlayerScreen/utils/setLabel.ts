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

// "סט ראשון", "סט שני"… and "סט אחרון" for the last of several sets.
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

// One set before the end, a heads-up that the next set is the last.
export const getSetHint = (round: number, rounds: number): string => {
  if (rounds > 1 && round === rounds - 1) {
    return "הסט הבא – סט אחרון";
  }

  return "";
};
