import { PartType } from "@/enum";
import type { Part, PartInfo, WorkoutClass } from "@/models";
import { splitSharedExercises } from "@/utils/exerciseUtils";
import { parseDate } from "@/utils/dateUtils";
import { formatTime, parseTime } from "@/utils/timeUtils";

const MS_IN_MINUTE = 60 * 1000;
const PART_TYPES: string[] = Object.values(PartType);

const normalizeType = (type?: string): string =>
  (type ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const isPartType = (type: string): type is PartType =>
  PART_TYPES.includes(type);

export const getPartType = (part: Part): PartType | undefined => {
  const type = normalizeType(part.type);

  return isPartType(type) ? type : undefined;
};

// The type to show for a part (EMOM, AMRAP, For Time…), as written in the
// JSON; none for an empty type, Descending or Swap.
export const getShownType = (part: Part): string | undefined => {
  const type = normalizeType(part.type);
  if (!type || type === PartType.DESCENDING || type === PartType.SWAP) {
    return undefined;
  }

  return part.type?.trim();
};

// The part's badge: its shown type, otherwise its label (1, 2…).
export const getPartBadge = (part: Part): string =>
  getShownType(part) ?? part.label;

// A whole-minute interval and total show the total in minutes ("24 min").
const formatTotal = (interval: number, total: number): string => {
  if (interval % MS_IN_MINUTE === 0 && total % MS_IN_MINUTE === 0) {
    return `${total / MS_IN_MINUTE} min`;
  }

  return formatTime(total);
};

export const getPartInfo = (part: Part): PartInfo => {
  const type = getPartType(part);
  const { options, shared, titles, isSeparate } = splitSharedExercises(
    part.options,
    part.optionTitles,
    type === PartType.FOR_TIME,
  );
  const intervalText = part.interval ?? part.total;
  const totalText = part.total ?? part.interval;
  if (!intervalText || !totalText) {
    return { isUntimed: true, options, shared, titles, isSeparate, type };
  }
  const interval = parseTime(intervalText);
  const total = parseTime(totalText);
  // Optional rest after each round (e.g. "6 Min AMRAP X4, 30 Sec Rest").
  const rest = part.rest ? parseTime(part.rest) : 0;
  // EMOM: the total is made of whole work + rest rounds, the last rest
  // included. Otherwise the total is the work only, with no rest after the
  // last round.
  const isEmom = type === PartType.EMOM;
  const cycle = isEmom ? interval + rest : interval;
  const rounds = Math.max(1, Math.floor(total / cycle));
  if (total % cycle !== 0) {
    console.warn(
      `Part ${part.label}: total ${part.total} is not a multiple of ${formatTime(cycle)}; using ${rounds} rounds.`,
    );
  }
  const hasRestAfterLast = isEmom && rest > 0;
  const restCount = hasRestAfterLast ? rounds : rounds - 1;
  const duration = rounds * interval + restCount * rest;

  return {
    isUntimed: false,
    options,
    shared,
    titles,
    isSeparate,
    type,
    interval,
    total,
    rounds,
    rest,
    hasRestAfterLast,
    duration,
    intervalText: formatTime(interval),
    totalText: formatTotal(interval, total),
    durationText: formatTime(duration),
  };
};

export const formatHour = (workoutClass: WorkoutClass): string =>
  (workoutClass.hour ?? "").trim().replace(/\s*-\s*/, "–");

const isUpcoming = (workoutClass: WorkoutClass, startOfToday: number) => {
  const day = parseDate(workoutClass.date)?.getTime();

  return day === undefined || day >= startOfToday;
};

export const getUpcomingClasses = (
  classes: WorkoutClass[],
  startOfToday: number,
): WorkoutClass[] =>
  classes.filter((workoutClass) => isUpcoming(workoutClass, startOfToday));

// "Re-Power", "RE POWER", "re power"… all end with a Tabata finisher
const TABATA_CLASS_PATTERN = /^re\W*power$/i;

export const hasTabata = (workoutClass: WorkoutClass): boolean =>
  TABATA_CLASS_PATTERN.test(workoutClass.name.trim());
