import { Page } from "@/enum";
import type { Part, TimedPartInfo, WorkoutClass } from "@/models";
import { getErrorMessage } from "@/utils/errorUtils";
import { getPartInfo } from "@/utils/workoutUtils";
import type { Route, RouteView } from "./types";

const INDEX_PATTERN = /^\d+$/;

const isIndex = (value?: string): value is string =>
  INDEX_PATTERN.test(value ?? "");

const parseHash = (hash: string): Route => {
  const [kind, classIndex, sub, partIndex] = hash
    .replace(/^#\/?/, "")
    .split("/");

  return { kind, classIndex, sub, partIndex };
};

const findClass = (
  classes: WorkoutClass[],
  { kind, classIndex }: Route,
): WorkoutClass | null => {
  if (kind !== "class" || !isIndex(classIndex)) {
    return null;
  }

  return classes[Number(classIndex)] ?? null;
};

const findPart = (
  workoutClass: WorkoutClass,
  { sub, partIndex }: Route,
): Part | null => {
  if (sub !== "part" || !isIndex(partIndex)) {
    return null;
  }

  return workoutClass.parts[Number(partIndex)] ?? null;
};

const findTimedPartInfo = (part: Part | null): TimedPartInfo | null => {
  if (!part) {
    return null;
  }
  const info = getPartInfo(part);
  if (info.isUntimed) {
    return null;
  }

  return info;
};

const findView = (classes: WorkoutClass[], hash: string): RouteView => {
  const route = parseHash(hash);
  const workoutClass = findClass(classes, route);
  if (!workoutClass) {
    return { page: Page.HOME };
  }
  const classIndex = Number(route.classIndex);
  const part = findPart(workoutClass, route);
  const info = findTimedPartInfo(part);
  if (part && info) {
    const partIndex = Number(route.partIndex);

    return {
      page: Page.PLAYER,
      workoutClass,
      classIndex,
      partIndex,
      part,
      info,
    };
  }
  workoutClass.parts.forEach(getPartInfo);

  return { page: Page.CLASS, workoutClass, classIndex };
};

export const getView = (classes: WorkoutClass[], hash: string): RouteView => {
  try {
    return findView(classes, hash);
  } catch (error) {
    return { page: Page.ERROR, message: getErrorMessage(error) };
  }
};
