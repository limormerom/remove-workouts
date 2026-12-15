import type { WorkoutClass } from "./workoutClass.js";

export interface WorkoutsResponse {
  classes: WorkoutClass[];
  updatedAt: string | null;
}
