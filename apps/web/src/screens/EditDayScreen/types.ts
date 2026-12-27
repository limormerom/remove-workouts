import type { RawWorkoutClass } from "@remove/shared";

export interface ExerciseDraft {
  id: number;
  text: string;
}

export interface OptionDraft {
  id: number;
  title: string;
  exercises: ExerciseDraft[];
}

export interface PartDraft {
  id: number;
  raw: Record<string, unknown>;
  label: string;
  type: string;
  isTotalOnly: boolean;
  interval: string;
  rounds: string;
  total: string;
  rest: string;
  options: OptionDraft[];
}

export interface ClassDraft {
  id: number;
  raw: RawWorkoutClass;
  name: string;
  parts: PartDraft[];
}
