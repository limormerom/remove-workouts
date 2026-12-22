import Anthropic from "@anthropic-ai/sdk";
import type { Config } from "@netlify/functions";
import { isRecord, validateWorkouts } from "@remove/shared";

// Reads photos of a workouts sheet with Claude and returns them as the
// workouts JSON (the same shape as seed.json). Nothing is saved here: the
// upload screen shows a preview, and saving is a separate PUT /api/workouts.

type ImageMediaType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

interface ScanImage {
  mediaType: ImageMediaType;
  data: string;
}

interface ScanRequest {
  images: ScanImage[];
  /** Sunday of the week the sheet is for, as DD/MM/YYYY. */
  weekStart: string;
}

const MODEL = "claude-opus-5-5";
const MAX_IMAGES = 6;
const MEDIA_TYPES: ImageMediaType[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
const DATE_PATTERN = /^\d{1,2}\/\d{1,2}\/\d{4}$/;
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };
const MISSING_KEY_MESSAGE =
  "חסר מפתח API של Claude בשרת (ANTHROPIC_API_KEY בהגדרות Netlify).";

const SYSTEM_PROMPT = `You turn photos of a gym's weekly workouts sheet into JSON for the gym's workout app.

Rules:
- Copy exercise lines exactly as written (keep numbers, reps, weights, notes such as *כבד*, Hebrew and English as they are). One exercise line per array item. Lines like "45 Sec Work 15 Sec Rest" or "3 Rounds" are lines too.
- Each class has a name (e.g. "Re - Strength", "Re-Power") and parts. A part has a label (A, B, C… as on the sheet), and interval, total and rest when the sheet shows them (e.g. "2:30", "12:30"). "rest" is the rest after each round (e.g. "6 Min AMRAP X4, 30 Sec Rest" is interval "6:00", rest "0:30", total "24:00"). Use an empty string when the sheet doesn't show one.
- type: the part's format when the sheet names it: "EMOM", "AMRAP", "For Time" or "Swap"; "Descending" for round-by-round rep schemes like 7/5/5/4/4. For EMOM the total includes the rests. Otherwise an empty string.
- Upper / lower body: when a part gives separate exercises for the lower body and the upper body (marked e.g. "Lower"/"Upper", "LB"/"UB", "פלג גוף תחתון"/"פלג גוף עליון", "רגליים"/"ידיים"), put them in "options": first {"title": "Lower body", ...}, then {"title": "Upper body", ...}, and leave "exercises" empty. Otherwise put the lines in "exercises" and leave "options" empty.
- Dates: use DD/MM/YYYY. If the sheet shows only weekdays, the week starts on Sunday {weekStart} (ראשון = Sunday). Several classes can share a date.
- hour and coach: only when the sheet shows them, otherwise empty strings.
- Don't invent classes or exercises that aren't on the sheet. If a word is unreadable, write your best reading.`;

const OPTION_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "exercises"],
  properties: {
    title: { type: "string", enum: ["Lower body", "Upper body"] },
    exercises: { type: "array", items: { type: "string" } },
  },
};

const OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["classes"],
  properties: {
    classes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["date", "name", "hour", "coach", "parts"],
        properties: {
          date: { type: "string", description: "DD/MM/YYYY" },
          name: { type: "string" },
          hour: { type: "string" },
          coach: { type: "string" },
          parts: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: [
                "label",
                "type",
                "interval",
                "total",
                "rest",
                "exercises",
                "options",
              ],
              properties: {
                label: { type: "string" },
                type: {
                  type: "string",
                  enum: ["", "EMOM", "AMRAP", "Descending", "Swap", "For Time"],
                },
                interval: { type: "string" },
                total: { type: "string" },
                rest: { type: "string" },
                exercises: { type: "array", items: { type: "string" } },
                options: { type: "array", items: OPTION_SCHEMA },
              },
            },
          },
        },
      },
    },
  },
};

interface ScannedPart {
  label: string;
  type: string;
  interval: string;
  total: string;
  rest: string;
  exercises: string[];
  options: { title: string; exercises: string[] }[];
}

interface ScannedClass {
  date: string;
  name: string;
  hour: string;
  coach: string;
  parts: ScannedPart[];
}

const sendJson = (body: unknown, status: number): Response =>
  Response.json(body, { status, headers: NO_STORE_HEADERS });

const sendError = (message: string, status: number): Response =>
  sendJson({ error: message }, status);

const toScanImage = (value: unknown): ScanImage | null => {
  if (!isRecord(value) || typeof value.data !== "string" || !value.data) {
    return null;
  }
  const mediaType = MEDIA_TYPES.find((type) => type === value.mediaType);

  return mediaType ? { mediaType, data: value.data } : null;
};

const readScanRequest = async (request: Request): Promise<ScanRequest> => {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new Error("הבקשה לא תקינה.");
  }
  if (!isRecord(body) || !Array.isArray(body.images)) {
    throw new Error("לא נשלחו תמונות.");
  }
  const images = body.images.map(toScanImage);
  if (images.length === 0 || images.some((image) => !image)) {
    throw new Error("אחת התמונות לא תקינה. אפשר להעלות JPG או PNG.");
  }
  if (images.length > MAX_IMAGES) {
    throw new Error(`אפשר עד ${MAX_IMAGES} תמונות בכל פעם.`);
  }
  const weekStart = String(body.weekStart ?? "");
  if (!DATE_PATTERN.test(weekStart)) {
    throw new Error("חסר תאריך תחילת השבוע.");
  }

  return { images: images as ScanImage[], weekStart };
};

// The scanned part, in the same shape as the parts in seed.json.
const toWorkoutPart = (part: ScannedPart) => {
  const timing = Object.fromEntries(
    (["interval", "total", "rest"] as const)
      .filter((key) => part[key].trim())
      .map((key) => [key, part[key].trim()]),
  );
  const lines =
    part.options.length > 0
      ? { options: part.options }
      : { exercises: part.exercises };

  const type = part.type.trim() ? { type: part.type.trim() } : {};

  return { label: part.label, ...type, ...timing, ...lines };
};

const toWorkoutClass = (scanned: ScannedClass) => ({
  name: scanned.name,
  ...(scanned.hour.trim() && { hour: scanned.hour.trim() }),
  ...(scanned.coach.trim() && { coach: scanned.coach.trim() }),
  parts: scanned.parts.map(toWorkoutPart),
});

/** { "DD/MM/YYYY": [class, ...] }, like seed.json. */
const toWorkoutsJson = (classes: ScannedClass[]) =>
  classes.reduce<Record<string, ReturnType<typeof toWorkoutClass>[]>>(
    (byDate, scanned) => {
      (byDate[scanned.date] ??= []).push(toWorkoutClass(scanned));

      return byDate;
    },
    {},
  );

const readSheet = async ({
  images,
  weekStart,
}: ScanRequest): Promise<ScannedClass[]> => {
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: "low",
      format: { type: "json_schema", schema: OUTPUT_SCHEMA },
    },
    system: SYSTEM_PROMPT.replace("{weekStart}", weekStart),
    messages: [
      {
        role: "user",
        content: [
          ...images.map((image) => ({
            type: "image" as const,
            source: {
              type: "base64" as const,
              media_type: image.mediaType,
              data: image.data,
            },
          })),
          { type: "text", text: "Read the workouts sheet in these photos." },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    throw new Error("לא הצלחנו לקרוא את התמונה. נסו תמונה אחרת.");
  }
  if (response.stop_reason === "max_tokens") {
    throw new Error("יש בתמונות יותר מדי טקסט. נסו פחות תמונות בכל פעם.");
  }
  const text = response.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("");

  return (JSON.parse(text) as { classes: ScannedClass[] }).classes;
};

const getScanErrorMessage = (error: unknown): string => {
  if (error instanceof Anthropic.AuthenticationError) {
    return MISSING_KEY_MESSAGE;
  }
  if (error instanceof Anthropic.RateLimitError) {
    return "יותר מדי בקשות כרגע. נסו שוב בעוד דקה.";
  }
  if (error instanceof Anthropic.APIError) {
    return `שגיאה בקריאת התמונה (${error.status ?? "רשת"}). נסו שוב.`;
  }

  return error instanceof Error ? error.message : String(error);
};

export default async (request: Request): Promise<Response> => {
  if (request.method !== "POST") {
    return sendError("Method not allowed", 405);
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return sendError(MISSING_KEY_MESSAGE, 500);
  }
  let scanRequest: ScanRequest;
  try {
    scanRequest = await readScanRequest(request);
  } catch (error) {
    return sendError(getScanErrorMessage(error), 400);
  }
  try {
    const json = toWorkoutsJson(await readSheet(scanRequest));
    const classes = validateWorkouts(json);

    return sendJson({ json, classes }, 200);
  } catch (error) {
    console.error("Could not read the workouts sheet:", error);

    return sendError(getScanErrorMessage(error), 502);
  }
};

export const config: Config = {
  path: "/api/workouts/scan",
};
