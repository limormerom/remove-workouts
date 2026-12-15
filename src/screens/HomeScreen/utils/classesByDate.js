import { parseDate } from "@/utils/dateUtils";
import { formatHour } from "@/utils/workoutUtils";

const HOUR_PATTERN = /^(\d{1,2}):(\d{2})/;

const getClassTimestamp = (workoutClass) => {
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

const compareByTime = (first, second) =>
  (first.timestamp ?? Infinity) - (second.timestamp ?? Infinity) ||
  first.index - second.index;

const addToGroups = (groups, item) => {
  const key = String(item.workoutClass.date ?? "").trim();
  const lastGroup = groups.at(-1);
  if (lastGroup?.key !== key) {
    return [...groups, { key, items: [item] }];
  }
  lastGroup.items.push(item);

  return groups;
};

export const getClassesByDate = (classes) =>
  classes
    .map((workoutClass, index) => ({
      workoutClass,
      index,
      timestamp: getClassTimestamp(workoutClass),
    }))
    .sort(compareByTime)
    .reduce(addToGroups, []);
