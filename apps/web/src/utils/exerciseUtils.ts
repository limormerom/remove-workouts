import type { PartOptions } from "@/models";

const LETTER_PATTERN = /[a-z]/i;

const NOTE_LINE_PATTERN = /^\*[^]*\*$/;

const DASHED_REPS_PATTERN = /^\d+(\s*-\s*\d+)+$/;

const isRepScheme = (line: string): boolean => !LETTER_PATTERN.test(line);

// A For Time rep scheme such as "10-20-10-20-10": the reps of the
// exercises under it, shown apart from the exercises.
export const isDashedReps = (line: string): boolean =>
  DASHED_REPS_PATTERN.test(line.trim());

// "10-20-10" → "10 – 20 – 10"
export const formatDashedReps = (line: string): string =>
  line
    .trim()
    .split(/\s*-\s*/)
    .join(" – ");

// A line written as "*2 Min Rest*" is a note, not an exercise: it is never
// highlighted as the round's exercise.
export const isNoteLine = (line: string): boolean =>
  NOTE_LINE_PATTERN.test(line.trim());

// "\n" inside a line starts a new row in the same box.
export const splitRows = (line: string): string[] =>
  line.split("\n").filter((row) => row.trim() !== "");

const addLineToBoxes = (boxes: string[][], line: string): string[][] => {
  const lastBox = boxes.at(-1);
  if (!lastBox || !isRepScheme(line)) {
    return [...boxes, [line]];
  }
  lastBox.push(line);

  return boxes;
};

// One box per exercise: the exercise line and the rep-scheme lines under it.
// "Separate" (For Time) gives every row its own box: rep schemes such as
// "10-20-10-20-10" aren't joined to the line above, and "\n" rows are split.
export const groupLinesIntoBoxes = (
  lines: string[],
  isSeparate = false,
): string[][] => {
  if (isSeparate) {
    return lines.flatMap(splitRows).map((row) => [row]);
  }

  return lines.reduce<string[][]>(addLineToBoxes, []);
};

const getBoxKey = (box: string[]): string =>
  box.map((line) => line.trim().replace(/\s+/g, " ").toLowerCase()).join("\n");

const isInEveryOption = (key: string, optionKeys: Set<string>[]): boolean =>
  optionKeys.every((keys) => keys.has(key));

// An exercise that appears in every option is done in all of them, so it is
// taken out of the options and shown once, under "BOTH".
export const splitSharedExercises = (
  options: string[][],
  titles: (string | undefined)[] = [],
  isSeparate = false,
): PartOptions => {
  if (options.length < 2) {
    return { options, shared: [], titles, isSeparate };
  }
  const optionBoxes = options.map((lines) =>
    groupLinesIntoBoxes(lines, isSeparate),
  );
  const optionKeys = optionBoxes.map((boxes) => new Set(boxes.map(getBoxKey)));
  const [firstBoxes] = optionBoxes;
  const sharedBoxes = firstBoxes.filter((box) =>
    isInEveryOption(getBoxKey(box), optionKeys),
  );
  if (sharedBoxes.length === 0) {
    return { options, shared: [], titles, isSeparate };
  }
  const sharedKeys = new Set(sharedBoxes.map(getBoxKey));
  const remaining = optionBoxes.map((boxes) =>
    boxes.filter((box) => !sharedKeys.has(getBoxKey(box))).flat(),
  );
  if (remaining.every((lines) => lines.length === 0)) {
    return {
      options: [options[0]],
      shared: [],
      titles: [titles[0]],
      isSeparate,
    };
  }
  if (remaining.some((lines) => lines.length === 0)) {
    return { options, shared: [], titles, isSeparate };
  }

  return {
    options: remaining,
    shared: sharedBoxes.flat(),
    titles,
    isSeparate,
  };
};

// Two options are a lower-body track and an upper-body track, in that order.
const TWO_OPTION_TITLES = ["Lower Body", "Upper Body"];

// The heading over an option: its own title, else "Lower Body" / "Upper Body"
// for two options, or "Option N" for more.
export const getOptionTitle = (
  titles: (string | undefined)[],
  optionIndex: number,
  optionCount: number,
): string | undefined => {
  if (optionCount < 2) {
    return titles[optionIndex];
  }
  if (optionCount === 2) {
    return titles[optionIndex] ?? TWO_OPTION_TITLES[optionIndex];
  }

  return titles[optionIndex] ?? `Option ${optionIndex + 1}`;
};

export const SHARED_OPTIONS_TITLE = "Both options";
