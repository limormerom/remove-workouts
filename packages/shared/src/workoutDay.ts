import { toDateSlug } from "./classId.js";
import { isRecord } from "./workoutParser.js";

export type RawWorkoutClass = Record<string, unknown>;

const DAY_ID_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const isClassOnDay = (
  value: unknown,
  dayId: string,
  dateKey?: string,
): value is RawWorkoutClass => {
  if (!isRecord(value)) {
    return false;
  }
  const date = value.date ?? dateKey;

  return date !== undefined && toDateSlug(String(date)) === dayId;
};

export const getDayDate = (dayId: string): string | null => {
  const match = DAY_ID_PATTERN.exec(dayId);
  if (!match) {
    return null;
  }
  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (date.toISOString().slice(0, 10) !== dayId) {
    return null;
  }

  return `${day}/${month}/${year}`;
};

export const getDayClasses = (
  json: unknown,
  dayId: string,
): RawWorkoutClass[] => {
  if (!isRecord(json)) {
    return [];
  }
  if (Array.isArray(json.classes)) {
    return json.classes.filter((value) => isClassOnDay(value, dayId));
  }

  return Object.entries(json).flatMap(([dateKey, list]) =>
    Array.isArray(list)
      ? list.filter((value) => isClassOnDay(value, dayId, dateKey))
      : [],
  );
};

const replaceInList = (
  list: unknown[],
  dayId: string,
  date: string,
  classes: RawWorkoutClass[],
): unknown[] => {
  const firstIndex = list.findIndex((value) => isClassOnDay(value, dayId));
  const insertIndex = firstIndex === -1 ? list.length : firstIndex;
  const isOtherDay = (value: unknown) => !isClassOnDay(value, dayId);

  return [
    ...list.slice(0, insertIndex),
    ...classes.map((workoutClass) => ({ ...workoutClass, date })),
    ...list.slice(insertIndex).filter(isOtherDay),
  ];
};

export const replaceDayClasses = (
  json: unknown,
  dayId: string,
  classes: RawWorkoutClass[],
): Record<string, unknown> => {
  const date = getDayDate(dayId);
  if (!date) {
    throw new Error(`תאריך לא תקין "${dayId}".`);
  }
  const plan = isRecord(json) ? json : {};
  if (Array.isArray(plan.classes)) {
    return {
      ...plan,
      classes: replaceInList(plan.classes, dayId, date, classes),
    };
  }

  const dayKey =
    Object.keys(plan).find((key) => toDateSlug(key) === dayId) ?? date;
  const otherDays = Object.entries(plan).map(([dateKey, list]) => [
    dateKey,
    Array.isArray(list)
      ? list.filter((value) => !isClassOnDay(value, dayId, dateKey))
      : list,
  ]);
  const nextPlan: Record<string, unknown> = Object.fromEntries(otherDays);
  const keptClasses = nextPlan[dayKey];
  const dayList = [
    ...classes.map(({ date: _date, ...workoutClass }) => workoutClass),
    ...(Array.isArray(keptClasses) ? keptClasses : []),
  ];
  if (dayList.length === 0) {
    delete nextPlan[dayKey];

    return nextPlan;
  }

  return { ...nextPlan, [dayKey]: dayList };
};
