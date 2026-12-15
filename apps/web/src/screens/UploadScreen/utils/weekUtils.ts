import type { WorkoutClass } from "@/models";
import { getClassesByDate } from "@/screens/HomeScreen/utils/classesByDate";
import { parseDate } from "@/utils/dateUtils";

const DAYS_IN_WEEK = 7;
const FRIDAY = 5;

export interface PreviewDay {
  date: Date;
  classes: WorkoutClass[];
}

export interface PreviewWeek {
  start: Date;
  days: PreviewDay[];
}

const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

const getSunday = (date: Date): Date => addDays(date, -date.getDay());

export const formatDayMonthYear = (date: Date): string =>
  `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;

/**
 * Sunday of the week a sheet photographed today is for: this week,
 * or next week from Friday on (the sheet for the coming week).
 */
export const getSheetWeekStart = (today = new Date()): string => {
  const sunday = getSunday(today);
  const start =
    today.getDay() >= FRIDAY ? addDays(sunday, DAYS_IN_WEEK) : sunday;

  return formatDayMonthYear(start);
};

const toWeek = (
  start: Date,
  byDay: Map<number, WorkoutClass[]>,
): PreviewWeek => ({
  start,
  days: Array.from({ length: DAYS_IN_WEEK }, (_, index) => {
    const date = addDays(start, index);

    return { date, classes: byDay.get(date.getTime()) ?? [] };
  }),
});

/** Sunday-to-Saturday weeks of the dated classes, each day sorted by hour. */
export const getPreviewWeeks = (classes: WorkoutClass[]): PreviewWeek[] => {
  const byDay = new Map<number, WorkoutClass[]>();
  const sundays = new Set<number>();
  for (const group of getClassesByDate(classes)) {
    const date = parseDate(group.key);
    if (!date) {
      continue;
    }
    byDay.set(
      date.getTime(),
      group.items.map((item) => item.workoutClass),
    );
    sundays.add(getSunday(date).getTime());
  }

  return [...sundays]
    .sort((first, second) => first - second)
    .map((sunday) => toWeek(new Date(sunday), byDay));
};

export const getUndatedClasses = (classes: WorkoutClass[]): WorkoutClass[] =>
  classes.filter((workoutClass) => !parseDate(workoutClass.date));

export const getFirstExercise = (workoutClass: WorkoutClass): string =>
  workoutClass.parts
    .flatMap((part) => part.options.flat())
    .find((line) => line.trim()) ?? "";
