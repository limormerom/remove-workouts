import {
  isRecord,
  validateWorkouts,
  type RawWorkoutClass,
} from "@remove/shared";
import type {
  ClassDraft,
  ExerciseDraft,
  OptionDraft,
  PartDraft,
} from "@/screens/EditDayScreen/types";
import {
  getDraftTotal,
  getInitialRounds,
} from "@/screens/EditDayScreen/utils/partTiming";
import { getErrorMessage } from "@/utils/errorUtils";
import { getPartInfo } from "@/utils/workoutUtils";

const NUMBER_PATTERN = /^\d+$/;

const idState = { last: 0 };

const createId = (): number => {
  idState.last += 1;

  return idState.last;
};

const toText = (value: unknown): string =>
  value === undefined || value === null ? "" : String(value);

const toList = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];

export const createExercise = (text = ""): ExerciseDraft => ({
  id: createId(),
  text,
});

export const createOption = (
  title = "",
  exercises: unknown[] = [""],
): OptionDraft => ({
  id: createId(),
  title,
  exercises: exercises.map((line) => createExercise(toText(line))),
});

const toOption = (option: unknown): OptionDraft =>
  isRecord(option)
    ? createOption(toText(option.title), toList(option.exercises))
    : createOption("", toList(option));

const toOptions = (part: Record<string, unknown>): OptionDraft[] => {
  const options = toList(part.options);

  return options.length > 0
    ? options.map(toOption)
    : [createOption("", toList(part.exercises))];
};

const toTiming = (raw: Record<string, unknown>) => {
  const type = toText(raw.type);
  const interval = toText(raw.interval);
  const total = toText(raw.total);
  const rest = toText(raw.rest);

  return {
    type,
    isTotalOnly: !interval && total !== "",
    interval,
    rounds: getInitialRounds({ type, interval, rest }, total),
    total,
    rest,
  };
};

const toPart = (value: unknown): PartDraft => {
  const raw = isRecord(value) ? value : {};

  return {
    id: createId(),
    raw,
    label: toText(raw.label),
    ...toTiming(raw),
    options: toOptions(raw),
  };
};

export const createPart = (label: number): PartDraft =>
  toPart({ label, exercises: [""] });

export const toClassDraft = (raw: RawWorkoutClass): ClassDraft => ({
  id: createId(),
  raw,
  name: toText(raw.name),
  parts: toList(raw.parts).map(toPart),
});

export const createClass = (name: string): ClassDraft => ({
  ...toClassDraft({ name }),
  parts: [createPart(1)],
});

export const renumberParts = (parts: PartDraft[]): PartDraft[] =>
  parts.map((part, index) =>
    NUMBER_PATTERN.test(part.label)
      ? { ...part, label: String(index + 1) }
      : part,
  );

const omitEmpty = (
  record: Record<string, string | number>,
): Record<string, string | number> =>
  Object.fromEntries(
    Object.entries(record).filter(([, value]) => value !== ""),
  );

const toRawLabel = (label: string): string | number =>
  NUMBER_PATTERN.test(label) ? Number(label) : label;

const toRawLines = (option: OptionDraft): string[] =>
  option.exercises.map(({ text }) => text.trim()).filter(Boolean);

const toRawOption = (option: OptionDraft): unknown => {
  const title = option.title.trim();
  const exercises = toRawLines(option);

  return title ? { title, exercises } : exercises;
};

const toRawExercises = (options: OptionDraft[]): Record<string, unknown> => {
  const [first] = options;
  if (options.length === 1 && !first.title.trim()) {
    return { exercises: toRawLines(first) };
  }

  return { options: options.map(toRawOption) };
};

const toRawTiming = (part: PartDraft): Record<string, string | number> => {
  const initial = toTiming(part.raw);
  const interval = part.interval.trim();
  const rest = part.rest.trim();
  if (part.isTotalOnly) {
    return omitEmpty({ rest, total: part.total.trim() });
  }
  const isUnchanged =
    interval === initial.interval &&
    rest === initial.rest &&
    part.rounds.trim() === initial.rounds;
  if (isUnchanged) {
    return omitEmpty({ interval, rest, total: initial.total });
  }

  return interval
    ? omitEmpty({ interval, rest, total: getDraftTotal(part) })
    : {};
};

const toRawPart = (part: PartDraft): Record<string, unknown> => {
  const {
    label: _label,
    type: _type,
    interval: _interval,
    total: _total,
    rest: _rest,
    exercises: _exercises,
    options: _options,
    ...others
  } = part.raw;

  return {
    ...omitEmpty({ label: toRawLabel(part.label.trim()), type: part.type }),
    ...toRawTiming(part),
    ...others,
    ...toRawExercises(part.options),
  };
};

export const toRawClass = (draft: ClassDraft): RawWorkoutClass => {
  const { name: _name, parts: _parts, ...others } = draft.raw;

  return {
    name: draft.name.trim(),
    ...others,
    parts: draft.parts.map((part) => {
      try {
        return toRawPart(part);
      } catch (error) {
        throw new Error(
          `${draft.name}, חלק ${part.label}: ${getErrorMessage(error)}`,
        );
      }
    }),
  };
};

export const checkRawClasses = (classes: RawWorkoutClass[]): void => {
  if (classes.length === 0) {
    return;
  }
  if (classes.some((workoutClass) => !workoutClass.name)) {
    throw new Error("יש שיעור בלי שם.");
  }
  for (const { name, parts } of validateWorkouts({ classes })) {
    for (const part of parts) {
      try {
        getPartInfo(part);
      } catch (error) {
        throw new Error(
          `${name}, חלק ${part.label}: ${getErrorMessage(error)}`,
        );
      }
    }
  }
};
