import type { Part, PartInfo, WorkoutClass } from "@/models";
import { splitSharedExercises } from "@/utils/exerciseUtils";
import { getStartOfToday, parseDate } from "@/utils/dateUtils";
import { formatTime, parseTime } from "@/utils/timeUtils";
import { parseWorkouts } from "@/utils/workoutParser";

const getRest = (part: Part, interval: number): number => {
  if (!part.rest) {
    return 0;
  }
  const rest = parseTime(part.rest);
  if (rest >= interval) {
    throw new Error(
      `Part ${part.label}: rest ${part.rest} must be shorter than interval ${part.interval}`,
    );
  }

  return rest;
};

export const getPartInfo = (part: Part): PartInfo => {
  const { options, shared, titles } = splitSharedExercises(
    part.options,
    part.optionTitles,
  );
  const intervalText = part.interval ?? part.total;
  const totalText = part.total ?? part.interval;
  if (!intervalText || !totalText) {
    return { isUntimed: true, options, shared, titles };
  }
  const interval = parseTime(intervalText);
  const total = parseTime(totalText);
  const rounds = Math.max(1, Math.floor(total / interval));
  if (total % interval !== 0) {
    console.warn(
      `Part ${part.label}: total ${part.total} is not a multiple of ${part.interval}; using ${rounds} rounds.`,
    );
  }
  const rest = getRest(part, interval);

  return {
    isUntimed: false,
    options,
    shared,
    titles,
    interval,
    total,
    rounds,
    rest,
    work: interval - rest,
    intervalText: formatTime(interval),
    totalText: formatTime(total),
  };
};

export const formatHour = (workoutClass: WorkoutClass): string =>
  (workoutClass.hour ?? "").trim().replace(/\s*-\s*/, "–");

const isUpcoming = (workoutClass: WorkoutClass, startOfToday: number) => {
  const day = parseDate(workoutClass.date)?.getTime();

  return day === undefined || day >= startOfToday;
};

export const readClasses = (json: unknown): WorkoutClass[] | null => {
  const classes = parseWorkouts(json);
  if (!classes) {
    return null;
  }
  const startOfToday = getStartOfToday();

  return classes.filter((workoutClass) =>
    isUpcoming(workoutClass, startOfToday),
  );
};
