import type { WorkoutClass } from "@/models";

export interface ClassItem {
  workoutClass: WorkoutClass;
  index: number;
  timestamp: number | null;
}

export interface DayGroup {
  key: string;
  items: ClassItem[];
}
