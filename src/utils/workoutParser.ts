import type { Part, WorkoutClass } from "@/models";

type UnknownRecord = Record<string, unknown>;

interface RawClass {
  value: UnknownRecord;
  dateKey?: string;
}

export const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const toText = (value: unknown): string | undefined => {
  if (value === undefined || value === null) {
    return undefined;
  }

  return String(value);
};

const toFilledText = (value: unknown): string | undefined => {
  if (!value) {
    return undefined;
  }

  return String(value);
};

const toLines = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map(String);
};

// An option is either a list of exercises, or
// { "title": "Upper body", "exercises": [...] } to give it a heading.
const toOptionLines = (option: unknown): string[] =>
  isRecord(option) ? toLines(option.exercises) : toLines(option);

const toOptionTitle = (option: unknown): string | undefined =>
  isRecord(option) ? toFilledText(option.title) : undefined;

const parseOptions = (part: UnknownRecord): string[][] => {
  if (Array.isArray(part.options)) {
    return part.options.map(toOptionLines);
  }

  return [toLines(part.exercises)];
};

const parseOptionTitles = (part: UnknownRecord): (string | undefined)[] => {
  if (Array.isArray(part.options)) {
    return part.options.map(toOptionTitle);
  }

  return [];
};

const parsePart = (value: unknown): Part => {
  const part = isRecord(value) ? value : {};

  return {
    label: toText(part.label) ?? "",
    title: toFilledText(part.title),
    interval: toFilledText(part.interval),
    total: toFilledText(part.total),
    rest: toFilledText(part.rest),
    options: parseOptions(part),
    optionTitles: parseOptionTitles(part),
  };
};

const parseParts = (value: unknown): Part[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map(parsePart);
};

const parseClass = ({ value, dateKey }: RawClass): WorkoutClass => ({
  name: toText(value.name) ?? "",
  coach: toFilledText(value.coach),
  date: toText(value.date) ?? dateKey,
  hour: toText(value.hour) ?? toText(value.time),
  parts: parseParts(value.parts),
});

const toRawClasses = (list: unknown, dateKey?: string): RawClass[] => {
  if (!Array.isArray(list)) {
    return [];
  }

  return list.filter(isRecord).map((value) => ({ value, dateKey }));
};

const getRawClasses = (json: UnknownRecord): RawClass[] => {
  if (Array.isArray(json.classes)) {
    return toRawClasses(json.classes);
  }

  return Object.entries(json).flatMap(([dateKey, list]) =>
    toRawClasses(list, dateKey),
  );
};

export const parseWorkouts = (json: unknown): WorkoutClass[] | null => {
  if (!isRecord(json)) {
    return null;
  }

  return getRawClasses(json).map(parseClass);
};
