import { useCallback } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { WORKOUTS_KEY } from "@/api/queryKeys";
import { fetchWorkouts } from "@/api/workoutsApi";
import type { WorkoutClass, WorkoutsResponse } from "@/models";
import { getUpcomingClasses } from "@/utils/workoutUtils";
import { useStartOfToday } from "./useStartOfToday";

const REFETCH_INTERVAL_MS = 5 * 60 * 1000;

export const useWorkouts = () => {
  const startOfToday = useStartOfToday();

  const selectUpcoming = useCallback(
    (data: WorkoutsResponse): WorkoutClass[] =>
      getUpcomingClasses(data.classes, startOfToday),
    [startOfToday],
  );

  return useQuery({
    queryKey: WORKOUTS_KEY,
    queryFn: ({ signal }) => fetchWorkouts(signal),
    select: selectUpcoming,
    placeholderData: keepPreviousData,
    refetchInterval: REFETCH_INTERVAL_MS,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
};
