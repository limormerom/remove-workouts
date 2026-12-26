import { useCallback } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { WORKOUTS_KEY } from "@/api/queryKeys";
import { fetchWorkouts } from "@/api/workoutsApi";
import type { WorkoutClass, WorkoutsResponse } from "@/models";
import { getStartOfWeek } from "@/utils/dateUtils";
import { getClassesFrom } from "@/utils/workoutUtils";
import { useStartOfToday } from "./useStartOfToday";

const REFETCH_INTERVAL_MS = 5 * 60 * 1000;

export const useWorkouts = () => {
  const startOfToday = useStartOfToday();

  const selectThisWeekOn = useCallback(
    (data: WorkoutsResponse): WorkoutClass[] =>
      getClassesFrom(data.classes, getStartOfWeek(startOfToday)),
    [startOfToday],
  );

  return useQuery({
    queryKey: WORKOUTS_KEY,
    queryFn: ({ signal }) => fetchWorkouts(signal),
    select: selectThisWeekOn,
    placeholderData: keepPreviousData,
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};
