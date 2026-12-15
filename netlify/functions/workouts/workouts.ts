import { getStore } from "@netlify/blobs";
import { purgeCache } from "@netlify/cache";
import type { Config } from "@netlify/functions";
import { validateWorkouts, type WorkoutsResponse } from "@remove/shared";
import seed from "./seed.json";

interface StoredWorkouts {
  json: unknown;
  updatedAt: string | null;
}

const STORE_NAME = "workouts";
const BLOB_KEY = "current";
const CACHE_TAG = "workouts";
const SOURCE_PATH = "/api/workouts/source";

const READ_HEADERS = {
  "Cache-Control": "public, max-age=0, must-revalidate",
  "Netlify-CDN-Cache-Control": "public, durable, s-maxage=60",
  "Netlify-Cache-Tag": CACHE_TAG,
};
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

const getWorkoutsStore = () =>
  getStore({ name: STORE_NAME, consistency: "strong" });

const readStored = async (): Promise<StoredWorkouts> => {
  const stored = await getWorkoutsStore().get(BLOB_KEY, { type: "json" });

  return stored ?? { json: seed, updatedAt: null };
};

const toResponseBody = (stored: StoredWorkouts): WorkoutsResponse => ({
  classes: validateWorkouts(stored.json),
  updatedAt: stored.updatedAt,
});

const sendJson = (
  body: unknown,
  status: number,
  headers: Record<string, string>,
): Response => Response.json(body, { status, headers });

const sendError = (message: string, status: number): Response =>
  sendJson({ error: message }, status, NO_STORE_HEADERS);

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

const readBody = async (request: Request): Promise<unknown> => {
  try {
    return await request.json();
  } catch {
    throw new Error("הטקסט שנשלח הוא לא JSON תקין.");
  }
};

const purgeWorkoutsCache = async () => {
  try {
    await purgeCache({ tags: [CACHE_TAG] });
  } catch (error) {
    console.warn("Could not purge the workouts cache:", error);
  }
};

const handleGet = async (request: Request): Promise<Response> => {
  const stored = await readStored();
  if (new URL(request.url).pathname === SOURCE_PATH) {
    return sendJson(stored, 200, NO_STORE_HEADERS);
  }

  return sendJson(toResponseBody(stored), 200, READ_HEADERS);
};

const handlePut = async (request: Request): Promise<Response> => {
  let stored: StoredWorkouts;
  let body: WorkoutsResponse;
  try {
    const json = await readBody(request);
    stored = { json, updatedAt: new Date().toISOString() };
    body = toResponseBody(stored);
  } catch (error) {
    return sendError(getErrorMessage(error), 400);
  }
  await getWorkoutsStore().setJSON(BLOB_KEY, stored);
  await purgeWorkoutsCache();

  return sendJson(body, 200, NO_STORE_HEADERS);
};

export default async (request: Request): Promise<Response> => {
  if (request.method === "GET") {
    return handleGet(request);
  }
  if (request.method === "PUT") {
    return handlePut(request);
  }

  return sendError("Method not allowed", 405);
};

export const config: Config = {
  path: ["/api/workouts", "/api/workouts/source"],
};
