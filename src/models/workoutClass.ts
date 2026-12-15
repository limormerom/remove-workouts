import type { Part } from "./part";

export interface WorkoutClass {
  name: string;
  coach?: string;
  date?: string;
  hour?: string;
  parts: Part[];
}
