import type { WorkoutClass } from "@/models";
import type { ClassItem, DayGroup } from "@/screens/HomeScreen/types";
import { parseDate } from "@/utils/dateUtils";
import { formatHour } from "@/utils/workoutUtils";

const HOUR_PATTERN = /^(\d{1,2}):(\d{2})/;

const getClassTimestamp = (workoutClass: WorkoutClass): number | null => {
  const date = parseDate(workoutClass.date);
  if (!date) {
    return null;
  }
  const hourMatch = HOUR_PATTERN.exec(formatHour(workoutClass));
  if (hourMatch) {
    date.setHours(Number(hourMatch[1]), Number(hourMatch[2]));
  }

  return date.getTime();
};

const compareByTime = (first: ClassItem, second: ClassItem): number =>
  (first.timestamp ?? Infinity) - (second.timestamp ?? Infinity) ||
  first.index - second.index;

const addToGroups = (groups: DayGroup[], item: ClassItem): DayGroup[] => {
  const key = (item.workoutClass.date ?? "").trim();
  const lastGroup = groups.at(-1);
  if (!lastGroup || lastGroup.key !== key) {
    return [...groups, { key, items: [item] }];
  }
  lastGroup.items.push(item);

  return groups;
};

export const getClassesByDate = (classes: WorkoutClass[]): DayGroup[] =>
  classes
    .map((workoutClass, index) => ({
      workoutClass,
      index,
      timestamp: getClassTimestamp(workoutClass),
    }))
    .sort(compareByTime)
    .reduce<DayGroup[]>(addToGroups, []);
