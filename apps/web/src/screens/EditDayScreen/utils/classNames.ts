import { parseWorkouts } from "@remove/shared";

const KNOWN_NAMES = ["Re - Strength", "Re-Power", "Re-Building", "FBW"];

const getNameKey = (name: string): string =>
  name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

export const getClassNames = (json: unknown): string[] => {
  const planNames = (parseWorkouts(json) ?? []).map(({ name }) => name.trim());
  const byKey = new Map<string, string>();
  for (const name of [...KNOWN_NAMES, ...planNames]) {
    const key = getNameKey(name);
    if (key && !byKey.has(key)) {
      byKey.set(key, name);
    }
  }

  return [...byKey.values()];
};
