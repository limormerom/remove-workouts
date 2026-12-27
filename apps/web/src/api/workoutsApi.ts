import type { RawWorkoutClass } from "@remove/shared";
import type { WorkoutsResponse } from "@/models";

export interface WorkoutsSource {
  json: unknown;
  updatedAt: string | null;
}

const WORKOUTS_URL = "/api/workouts";
const SOURCE_URL = "/api/workouts/source";
const DAY_URL = "/api/workouts/day";
const JSON_HEADERS = { "Content-Type": "application/json" };

const readError = async (response: Response): Promise<string> => {
  try {
    const body = await response.json();
    return body.error ?? `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}`;
  }
};

const request = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(await readError(response));
  }

  return response.json();
};

export const fetchWorkouts = (signal: AbortSignal): Promise<WorkoutsResponse> =>
  request(WORKOUTS_URL, { signal, cache: "no-cache" });

export const fetchWorkoutsSource = (
  signal: AbortSignal,
): Promise<WorkoutsSource> =>
  request(SOURCE_URL, { signal, cache: "no-store" });

export const uploadWorkouts = (json: unknown): Promise<WorkoutsResponse> =>
  request(WORKOUTS_URL, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(json),
  });

export const updateWorkoutsDay = (
  dayId: string,
  classes: RawWorkoutClass[],
): Promise<WorkoutsResponse> =>
  request(`${DAY_URL}/${encodeURIComponent(dayId)}`, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify({ classes }),
  });
