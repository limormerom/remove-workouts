import type { Part, TimedPartInfo, WorkoutClass } from "@/models";
import { getPartInfo } from "@/utils/workoutUtils";

const INDEX_PATTERN = /^\d+$/;

const isIndex = (value?: string): value is string =>
  INDEX_PATTERN.test(value ?? "");

export const findClass = (
  classes: WorkoutClass[],
  classIndex?: string,
): WorkoutClass | null => {
  if (!isIndex(classIndex)) {
    return null;
  }

  return classes[Number(classIndex)] ?? null;
};

export const findTimedPart = (
  workoutClass: WorkoutClass,
  partIndex?: string,
): { part: Part; info: TimedPartInfo } | null => {
  if (!isIndex(partIndex)) {
    return null;
  }
  const part = workoutClass.parts[Number(partIndex)];
  if (!part) {
    return null;
  }
  const info = getPartInfo(part);
  if (info.isUntimed) {
    return null;
  }

  return { part, info };
};
