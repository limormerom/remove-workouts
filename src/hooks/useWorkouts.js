import { useEffect, useState } from "react";
import { readClasses } from "@/utils/workoutUtils";

export const LOAD_STATUS = {
  LOADING: "loading",
  PICKER: "picker",
  READY: "ready",
};

const WORKOUTS_URL = "workouts.json";
const NO_CLASSES_ERR = "The file has no classes by date.";

const fetchWorkouts = async (signal) => {
  const response = await fetch(WORKOUTS_URL, { cache: "no-cache", signal });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return response.json();
};

const getStateFromJson = (json) => {
  const classes = readClasses(json);
  if (!classes) {
    return { status: LOAD_STATUS.PICKER, error: NO_CLASSES_ERR };
  }

  return { status: LOAD_STATUS.READY, classes };
};

export const useWorkouts = () => {
  const [workouts, setWorkouts] = useState({ status: LOAD_STATUS.LOADING });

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
        setWorkouts({ status: LOAD_STATUS.PICKER });
      }
    };
    loadWorkouts();

    return () => controller.abort();
  }, []);

  const handleJsonLoad = (json) => setWorkouts(getStateFromJson(json));

  const handleLoadError = (error) =>
    setWorkouts({ status: LOAD_STATUS.PICKER, error });

  return { workouts, handleJsonLoad, handleLoadError };
};
