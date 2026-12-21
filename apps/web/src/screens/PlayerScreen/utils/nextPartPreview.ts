import type { Part } from "@/models";
import { groupLinesIntoBoxes } from "@/utils/exerciseUtils";
import { splitNotes } from "@/utils/noteUtils";
import { splitScheme } from "./repScheme";

// Leading reps such as "10 " or "7/7 ", but not a duration like "45 Sec".
const LEADING_REPS_PATTERN =
  /^\d+(?:\s*\/\s*\d+)*\s+(?!(?:sec|secs|seconds|min|mins|minutes|cal|cals)\b)/i;

// A tempo such as "*3*1*3"
const TEMPO_PATTERN = /\*[\d*]+/g;

// Just the exercise's name: no reps, no round scheme and no notes.
const getExerciseName = (line: string): string => {
  const withoutNotes = splitNotes(line)
    .filter((piece) => !piece.isNote)
    .map((piece) => piece.text)
    .join(" ");

  return splitScheme(withoutNotes)
    .text.replace(TEMPO_PATTERN, "")
    .replace(LEADING_REPS_PATTERN, "")
    .replace(/\s+/g, " ")
    .trim();
};

// The names of the exercises in a part, each once, in order.
export const getExerciseNames = (part: Part): string[] => {
  const names = part.options
    .flatMap(groupLinesIntoBoxes)
    .map(([exercise]) => getExerciseName(exercise))
    .filter((name) => name !== "");

  return [...new Set(names)];
};
