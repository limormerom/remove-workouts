import type { Part } from "@/models";
import { groupLinesIntoBoxes, splitRows } from "@/utils/exerciseUtils";
import { splitNotes } from "@/utils/noteUtils";
import { splitScheme } from "./repScheme";

const LEADING_REPS_PATTERN =
  /^\d+(?:\s*\/\s*\d+)*\s+(?!(?:sec|secs|seconds|min|mins|minutes|cal|cals)\b)/i;

const TEMPO_PATTERN = /\*[\d*]+/g;

const LETTER_PATTERN = /\p{L}/u;

const getFirstRow = (line: string): string => {
  const rows = splitRows(line);

  return rows.find((row) => LETTER_PATTERN.test(row)) ?? rows[0] ?? "";
};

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

export const getExerciseNames = (part: Part): string[] => {
  const names = part.options
    .flatMap((lines) => groupLinesIntoBoxes(lines))
    .map(([exercise]) => getExerciseName(getFirstRow(exercise)))
    .filter((name) => name !== "");

  return [...new Set(names)];
};
