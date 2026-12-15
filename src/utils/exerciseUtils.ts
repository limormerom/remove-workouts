import type { PartOptions } from "@/models";

const LETTER_PATTERN = /[a-z]/i;

const isRepScheme = (line: string): boolean => !LETTER_PATTERN.test(line);

const addLineToBoxes = (boxes: string[][], line: string): string[][] => {
  const lastBox = boxes.at(-1);
  if (!lastBox || !isRepScheme(line)) {
    return [...boxes, [line]];
  }
  lastBox.push(line);

  return boxes;
};

// One box per exercise: the exercise line and the rep-scheme lines under it.
export const groupLinesIntoBoxes = (lines: string[]): string[][] =>
  lines.reduce<string[][]>(addLineToBoxes, []);

const getBoxKey = (box: string[]): string =>
  box.map((line) => line.trim().replace(/\s+/g, " ").toLowerCase()).join("\n");

const isInEveryOption = (key: string, optionKeys: Set<string>[]): boolean =>
  optionKeys.every((keys) => keys.has(key));

// An exercise that appears in every option is done in all of them, so it is
// taken out of the options and shown once, under "BOTH".
export const splitSharedExercises = (options: string[][]): PartOptions => {
  if (options.length < 2) {
    return { options, shared: [] };
  }
  const optionBoxes = options.map(groupLinesIntoBoxes);
  const optionKeys = optionBoxes.map((boxes) => new Set(boxes.map(getBoxKey)));
  const [firstBoxes] = optionBoxes;
  const sharedBoxes = firstBoxes.filter((box) =>
    isInEveryOption(getBoxKey(box), optionKeys),
  );
  if (sharedBoxes.length === 0) {
    return { options, shared: [] };
  }
  const sharedKeys = new Set(sharedBoxes.map(getBoxKey));
  const remaining = optionBoxes.map((boxes) =>
    boxes.filter((box) => !sharedKeys.has(getBoxKey(box))).flat(),
  );
  if (remaining.every((lines) => lines.length === 0)) {
    return { options: [options[0]], shared: [] };
  }
  if (remaining.some((lines) => lines.length === 0)) {
    return { options, shared: [] };
  }

  return { options: remaining, shared: sharedBoxes.flat() };
};
