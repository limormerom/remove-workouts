import { getPartInfo } from "@/utils/workoutUtils";

export const PAGE = {
  HOME: "home",
  CLASS: "class",
  PLAYER: "player",
  ERROR: "error",
};

const INDEX_PATTERN = /^\d+$/;

const isIndex = (value) => INDEX_PATTERN.test(value ?? "");

const parseHash = (hash) => {
  const [kind, classIndex, sub, partIndex] = hash
    .replace(/^#\/?/, "")
    .split("/");

  return { kind, classIndex, sub, partIndex };
};

const findClass = (classes, { kind, classIndex }) => {
  if (kind !== "class" || !isIndex(classIndex)) {
    return null;
  }

  return classes[classIndex] ?? null;
};

const findPart = (workoutClass, { sub, partIndex }) => {
  if (sub !== "part" || !isIndex(partIndex)) {
    return null;
  }

  return workoutClass.parts[partIndex] ?? null;
};

const findTimedPartInfo = (part) => {
  if (!part) {
    return null;
  }
  const info = getPartInfo(part);
  if (info.isUntimed) {
    return null;
  }

  return info;
};

const findView = (classes, hash) => {
  const route = parseHash(hash);
  const workoutClass = findClass(classes, route);
  if (!workoutClass) {
    return { page: PAGE.HOME };
  }
  const classIndex = Number(route.classIndex);
  const part = findPart(workoutClass, route);
  const info = findTimedPartInfo(part);
  if (info) {
    const partIndex = Number(route.partIndex);

    return {
      page: PAGE.PLAYER,
      workoutClass,
      classIndex,
      partIndex,
      part,
      info,
    };
  }
  workoutClass.parts.forEach(getPartInfo);

  return { page: PAGE.CLASS, workoutClass, classIndex };
};

export const getView = (classes, hash) => {
  try {
    return findView(classes, hash);
  } catch (error) {
    return { page: PAGE.ERROR, message: error.message };
  }
};
