import type { Part } from "./part.js";

export interface WorkoutClass {
  id: string;
  name: string;
  coach?: string;
  date?: string;
  hour?: string;
  parts: Part[];
}
