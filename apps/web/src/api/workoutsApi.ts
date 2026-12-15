import type { WorkoutsResponse } from "@/models";

export interface WorkoutsSource {
  json: unknown;
  updatedAt: string | null;
}

const WORKOUTS_URL = "/api/workouts";
const SOURCE_URL = "/api/workouts/source";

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

export const uploadWorkouts = (text: string): Promise<WorkoutsResponse> =>
  request(WORKOUTS_URL, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: text,
  });
