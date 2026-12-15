import { getStartOfToday, parseDate } from "@/utils/dateUtils";
import { formatTime, parseTime } from "@/utils/timeUtils";

const getOptions = (part) => part.options ?? [part.exercises ?? []];

const getRest = (part, interval) => {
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

export const getPartInfo = (part) => {
  const options = getOptions(part);
  if (!part.interval && !part.total) {
    return { isUntimed: true, options };
  }
  const interval = parseTime(part.interval ?? part.total);
  const total = parseTime(part.total ?? part.interval);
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
    interval,
    total,
    rounds,
    rest,
    work: interval - rest,
    intervalText: formatTime(interval),
    totalText: formatTime(total),
  };
};

export const formatHour = (workoutClass) =>
  String(workoutClass.hour ?? workoutClass.time ?? "")
    .trim()
    .replace(/\s*-\s*/, "–");

const getClassesFromDateKeys = (json) =>
  Object.entries(json)
    .filter(([, list]) => Array.isArray(list))
    .flatMap(([date, list]) =>
      list.map((workoutClass) => ({
        ...workoutClass,
        date: workoutClass.date ?? date,
      })),
    );

const getAllClasses = (json) => {
  if (Array.isArray(json.classes)) {
    return json.classes;
  }

  return getClassesFromDateKeys(json);
};

const isUpcoming = (workoutClass, startOfToday) => {
  const day = parseDate(workoutClass.date)?.getTime();

  return day === undefined || day >= startOfToday;
};

const isWorkoutsObject = (json) =>
  Boolean(json) && typeof json === "object" && !Array.isArray(json);

export const readClasses = (json) => {
  if (!isWorkoutsObject(json)) {
    return null;
  }
  const startOfToday = getStartOfToday();

  return getAllClasses(json).filter((workoutClass) =>
    isUpcoming(workoutClass, startOfToday),
  );
};
