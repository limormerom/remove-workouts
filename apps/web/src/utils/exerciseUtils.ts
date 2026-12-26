import type { Part, PartOptions, WorkoutClass } from "@/models";
import { parseDate } from "@/utils/dateUtils";

const LETTER_PATTERN = /[a-z]/i;

const NOTE_LINE_PATTERN = /^\*[^]*\*$/;

const DASHED_REPS_PATTERN = /^\d+(\s*-\s*\d+)+$/;

const isRepScheme = (line: string): boolean => !LETTER_PATTERN.test(line);

export const isDashedReps = (line: string): boolean =>
  DASHED_REPS_PATTERN.test(line.trim());

export const formatDashedReps = (line: string): string =>
  line
    .trim()
    .split(/\s*-\s*/)
    .join(" – ");

export const isNoteLine = (line: string): boolean =>
  NOTE_LINE_PATTERN.test(line.trim());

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

const LOWER_BODY = "Lower Body";
const UPPER_BODY = "Upper Body";
const TWO_OPTION_TITLES = [LOWER_BODY, UPPER_BODY];
const FRIDAY = 5;
const RE_POWER_PATTERN = /^re\W*power$/i;
const FRIDAY_RE_POWER_TITLES = [
  [LOWER_BODY, LOWER_BODY],
  [UPPER_BODY, UPPER_BODY],
  [LOWER_BODY, UPPER_BODY],
];

export const getFixedOptionTitles = (
  workoutClass: WorkoutClass,
  part: Part,
): string[] | undefined => {
  const isFridayRePower =
    RE_POWER_PATTERN.test(workoutClass.name.trim()) &&
    parseDate(workoutClass.date)?.getDay() === FRIDAY;
  if (!isFridayRePower) {
    return undefined;
  }

  return FRIDAY_RE_POWER_TITLES[workoutClass.parts.indexOf(part)];
};

const CORE_PATTERN =
  /pallof|(?<!copenhagen )plank|leg raise|crunch|sit ups?|hollow|russian twist|mountain climber/i;
const LOWER_PATTERN =
  /squat|deadlift|\brdl\b|lunge|hip thrust|glute|bridge|good morning|copenhagen|wall sit|side walk|hip abduction|step ups?|\bleg\b|calf|box jump|hamstring/i;
const UPPER_PATTERN =
  /press|\brows?\b|curl|pull ?ups?|chin ?ups?|push ?ups?|\bdips?\b|triceps|biceps|shoulder|lateral raise|pull over|pull apart|pulldown|face pull|\bfly\b|\barm\b/i;

const getLineBody = (line: string): string | undefined => {
  if (CORE_PATTERN.test(line)) {
    return undefined;
  }
  if (LOWER_PATTERN.test(line)) {
    return LOWER_BODY;
  }
  if (UPPER_PATTERN.test(line)) {
    return UPPER_BODY;
  }

  return undefined;
};

export const detectOptionBody = (lines: string[]): string | undefined => {
  const bodies = lines.flatMap(splitRows).map(getLineBody);
  const lowerCount = bodies.filter((body) => body === LOWER_BODY).length;
  const upperCount = bodies.filter((body) => body === UPPER_BODY).length;
  if (lowerCount === upperCount) {
    return undefined;
  }

  return lowerCount > upperCount ? LOWER_BODY : UPPER_BODY;
};

const OPPOSITE_BODY: Record<string, string> = {
  [LOWER_BODY]: UPPER_BODY,
  [UPPER_BODY]: LOWER_BODY,
};

const getOtherOptionTitle = (
  titles: (string | undefined)[],
  options: string[][],
  optionIndex: number,
): string | undefined => {
  const otherIndex = 1 - optionIndex;
  const otherTitle =
    titles[otherIndex] ?? detectOptionBody(options[otherIndex]);

  return otherTitle ? OPPOSITE_BODY[otherTitle] : undefined;
};

export const getOptionTitle = (
  titles: (string | undefined)[],
  options: string[][],
  optionIndex: number,
  fixedTitles?: string[],
): string | undefined => {
  if (options.length < 2) {
    return titles[optionIndex];
  }
  if (options.length > 2) {
    return titles[optionIndex] ?? `Option ${optionIndex + 1}`;
  }
  const title = titles[optionIndex] ?? detectOptionBody(options[optionIndex]);
  if (title) {
    return title;
  }
  if (fixedTitles) {
    return fixedTitles[optionIndex];
  }

  return (
    getOtherOptionTitle(titles, options, optionIndex) ??
    TWO_OPTION_TITLES[optionIndex]
  );
};

export const SHARED_OPTIONS_TITLE = "Both options";
