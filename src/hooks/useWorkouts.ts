import { useEffect, useState } from "react";
import { LoadStatus } from "@/enum";
import type { WorkoutClass } from "@/models";
import { readClasses } from "@/utils/workoutUtils";

export type WorkoutsState =
  | { status: LoadStatus.LOADING }
  | { status: LoadStatus.PICKER; error?: string }
  | { status: LoadStatus.READY; classes: WorkoutClass[] };

const WORKOUTS_URL = "workouts.json";
const NO_CLASSES_ERR = "The file has no classes by date.";

const fetchWorkouts = async (signal: AbortSignal): Promise<unknown> => {
  const response = await fetch(WORKOUTS_URL, { cache: "no-cache", signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
};

const getStateFromJson = (json: unknown): WorkoutsState => {
  const classes = readClasses(json);
  if (!classes) {
    return { status: LoadStatus.PICKER, error: NO_CLASSES_ERR };
  }

  return { status: LoadStatus.READY, classes };
};

export const useWorkouts = () => {
  const [workouts, setWorkouts] = useState<WorkoutsState>({
    status: LoadStatus.LOADING,
  });

  useEffect(() => {
    const controller = new AbortController();
    const loadWorkouts = async () => {
      try {
        const json = await fetchWorkouts(controller.signal);
        setWorkouts(getStateFromJson(json));
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }
        console.warn("Could not fetch workouts.json:", error);
        setWorkouts({ status: LoadStatus.PICKER });
      }
    };
    loadWorkouts();

    return () => controller.abort();
  }, []);

  const handleJsonLoad = (json: unknown) => setWorkouts(getStateFromJson(json));

  const handleLoadError = (error: string) =>
    setWorkouts({ status: LoadStatus.PICKER, error });

  return { workouts, handleJsonLoad, handleLoadError };
};
