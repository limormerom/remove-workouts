const LETTER_PATTERN = /[a-z]/i;
const ROUND_SCHEME_PATTERN = /(\d+(?:\s*\/\s*\d+){2,})\s*$/;

const isRepScheme = (line) => !LETTER_PATTERN.test(line);

const addLineToBoxes = (boxes, line) => {
  const lastBox = boxes.at(-1);
  if (!lastBox || !isRepScheme(line)) {
    return [...boxes, [line]];
  }
  lastBox.push(line);

  return boxes;
};

export const groupLinesIntoBoxes = (lines) => lines.reduce(addLineToBoxes, []);

export const splitScheme = (line) => {
  const match = ROUND_SCHEME_PATTERN.exec(line);
  if (!match) {
    return { text: line, steps: null };
  }

  return {
    text: line.slice(0, match.index),
    steps: match[1].split("/").map((step) => step.trim()),
  };
};

export const getCurrentStepIndex = (round, stepCount) => {
  if (round <= 0) {
    return -1;
  }

  return Math.min(round, stepCount) - 1;
};
