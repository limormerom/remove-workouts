import type { WorkoutClass, WorkoutsResponse } from "@/models";

export interface WorkoutsSource {
  json: unknown;
  updatedAt: string | null;
}

const WORKOUTS_URL = "/api/workouts";
const SOURCE_URL = "/api/workouts/source";
const SCAN_URL = "/api/workouts/scan";
const JSON_HEADERS = { "Content-Type": "application/json" };

export interface ScanImage {
  mediaType: string;
  /** Base64, without the data: prefix. */
  data: string;
}

export interface ScanRequest {
  images: ScanImage[];
  /** Sunday of the week the sheet is for, as DD/MM/YYYY. */
  weekStart: string;
}

/** The workouts JSON read from the photos, and its classes for the preview. */
export interface ScanResult {
  json: unknown;
  classes: WorkoutClass[];
}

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

export const scanWorkouts = (scanRequest: ScanRequest): Promise<ScanResult> =>
  request(SCAN_URL, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify(scanRequest),
  });

export const uploadWorkouts = (json: unknown): Promise<WorkoutsResponse> =>
  request(WORKOUTS_URL, {
    method: "PUT",
    headers: JSON_HEADERS,
    body: JSON.stringify(json),
  });
