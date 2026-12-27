import type { WorkoutClass } from "./models/index.js";

const DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const HOUR_PATTERN = /(\d{1,2}):(\d{2})/;
const FALLBACK_ID = "class";

const toSlug = (text?: string): string =>
  (text ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

export const toDateSlug = (date?: string): string => {
  const match = DATE_PATTERN.exec((date ?? "").trim());
  if (!match) {
    return toSlug(date);
  }
  const [, day, month, year] = match;

  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
};

const toHourSlug = (hour?: string): string => {
  const match = HOUR_PATTERN.exec(hour ?? "");
  if (!match) {
    return toSlug(hour);
  }

  return `${match[1].padStart(2, "0")}${match[2]}`;
};

const getBaseId = (workoutClass: Omit<WorkoutClass, "id">): string =>
  [
    toDateSlug(workoutClass.date),
    toHourSlug(workoutClass.hour),
    toSlug(workoutClass.name),
  ]
    .filter(Boolean)
    .join("-") || FALLBACK_ID;

export const withClassIds = (
  classes: Omit<WorkoutClass, "id">[],
): WorkoutClass[] => {
  const counts = new Map<string, number>();

  return classes.map((workoutClass) => {
    const baseId = getBaseId(workoutClass);
    const count = (counts.get(baseId) ?? 0) + 1;
    counts.set(baseId, count);
    const id = count === 1 ? baseId : `${baseId}-${count}`;

    return { ...workoutClass, id };
  });
};
