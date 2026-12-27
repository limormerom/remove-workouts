import { validateWorkouts } from "@remove/shared";
import type { WorkoutsDraft } from "@/models";

export const toDraft = (json: unknown): WorkoutsDraft => ({
  json,
  classes: validateWorkouts(json),
});
