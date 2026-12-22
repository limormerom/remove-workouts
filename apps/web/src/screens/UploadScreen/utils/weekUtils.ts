import type { WorkoutClass } from "@/models";
import { getClassesByDate } from "@/screens/HomeScreen/utils/classesByDate";
import { parseDate } from "@/utils/dateUtils";

const DAYS_IN_WEEK = 7;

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

export const getPreviewWeeks = (classes: WorkoutClass[]): PreviewWeek[] => {
  const byDay = new Map<number, WorkoutClass[]>();
  const sundays = new Set<number>();
  for (const group of getClassesByDate(classes)) {
    const date = parseDate(group.key);
    if (!date) {
      continue;
    }
    const dayClasses = byDay.get(date.getTime()) ?? [];
    dayClasses.push(...group.items.map((item) => item.workoutClass));
    byDay.set(date.getTime(), dayClasses);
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
