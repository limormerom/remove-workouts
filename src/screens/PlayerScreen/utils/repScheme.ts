const LETTER_PATTERN = /[a-z]/i;
const ROUND_SCHEME_PATTERN = /(\d+(?:\s*\/\s*\d+){2,})\s*$/;

interface SplitScheme {
  text: string;
  steps: string[] | null;
}

const isRepScheme = (line: string): boolean => !LETTER_PATTERN.test(line);

const addLineToBoxes = (boxes: string[][], line: string): string[][] => {
  const lastBox = boxes.at(-1);
  if (!lastBox || !isRepScheme(line)) {
    return [...boxes, [line]];
  }
  lastBox.push(line);

  return boxes;
};

export const groupLinesIntoBoxes = (lines: string[]): string[][] =>
  lines.reduce<string[][]>(addLineToBoxes, []);

export const splitScheme = (line: string): SplitScheme => {
  const match = ROUND_SCHEME_PATTERN.exec(line);
  if (!match) {
    return { text: line, steps: null };
  }

  return {
    text: line.slice(0, match.index),
    steps: match[1].split("/").map((step) => step.trim()),
  };
};

export const getCurrentStepIndex = (
  round: number,
  stepCount: number,
): number => {
  if (round <= 0) {
    return -1;
  }

  return Math.min(round, stepCount) - 1;
};
