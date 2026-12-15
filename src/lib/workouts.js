// Pure helpers: time parsing/formatting, dates, and reading workouts.json.
// No DOM here, so all of it is easy to test.

const DATE_RE = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;

// "2:30" -> 150000 ms
export function parseTime(text) {
  const m = /^(\d+):([0-5]\d)$/.exec(String(text).trim());
  if (!m) throw new Error(`Invalid time "${text}" (use m:ss, e.g. 2:30)`);
  return (Number(m[1]) * 60 + Number(m[2])) * 1000;
}

// ms -> "2:30" (rounded up, so the clock shows 2:30 until a full second has passed)
export function formatTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// "0:20" -> "20 sec", "2:30" -> "2:30"
export function shortTime(ms) {
  return ms < 60000 ? `${ms / 1000} sec` : formatTime(ms);
}

export function partInfo(part) {
  // A part has either "exercises" (one list) or "options" (lists separated by OR).
  const options = part.options ?? [part.exercises ?? []];
  // A part with no times (e.g. a Tabata finisher) is shown, but has no timer.
  if (!part.interval && !part.total) return { untimed: true, options };
  // Only a total (e.g. "24 Min AMRAP"): one countdown of the whole total.
  const interval = parseTime(part.interval ?? part.total);
  const total = parseTime(part.total ?? part.interval);
  const rounds = Math.max(1, Math.floor(total / interval));
  if (total % interval !== 0) {
    console.warn(`Part ${part.label}: total ${part.total} is not a multiple of ${part.interval}; using ${rounds} rounds.`);
  }
  // Optional "rest": the last part of each interval is rest (e.g. Tabata 0:30 with 0:10 rest).
  const rest = part.rest ? parseTime(part.rest) : 0;
  if (rest >= interval) throw new Error(`Part ${part.label}: rest ${part.rest} must be shorter than interval ${part.interval}`);
  return { interval, total, rounds, rest, work: interval - rest, options,
    intervalText: formatTime(interval), totalText: formatTime(total) };
}

function parseDate(text) {
  const m = DATE_RE.exec(String(text ?? '').trim());
  return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null;
}

// "14/11/2026" -> "Sat · 14/11/2026" (weekday added when the date is valid)
export function formatDate(text) {
  const d = parseDate(text);
  if (!d) return text || '';
  return `${d.toLocaleDateString('en-GB', { weekday: 'short' })} · ${text.trim()}`;
}

// "14/11/2026" -> "Saturday · 14/11/2026"; no date -> "No date"
export function dayHeading(text) {
  const date = String(text ?? '').trim();
  const d = parseDate(date);
  if (!d) return date || 'No date';
  return `${d.toLocaleDateString('en-GB', { weekday: 'long' })} · ${date}`;
}

// "20:00 - 21:00" -> "20:00–21:00" ("time" is still accepted from older files)
export function formatHour(cls) {
  return String(cls.hour ?? cls.time ?? '').trim().replace(/\s*-\s*/, '–');
}

// Start of today (local time), so today's classes are still shown.
function startOfToday() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

// workouts.json is keyed by date: { "15/12/2026": [ { name, parts, ... } ] }.
// Turn it into one list of classes, each with its "date", keeping only the
// dates from today on. (The older { "classes": [...] } format is still accepted.)
export function readClasses(json) {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null;
  let classes;
  if (Array.isArray(json.classes)) {
    classes = json.classes;
  } else {
    classes = [];
    for (const [date, list] of Object.entries(json)) {
      if (!Array.isArray(list)) continue;
      for (const cls of list) classes.push({ ...cls, date: cls.date ?? date });
    }
  }
  const today = startOfToday();
  return classes.filter((cls) => {
    const day = parseDate(cls.date)?.getTime();
    return day == null || day >= today;
  });
}

// "14/11/2026" + "20:00" -> timestamp; null when there's no valid date.
function classTimestamp(cls) {
  const d = parseDate(cls.date);
  if (!d) return null;
  // Sort by the start of the hour range ("20:00 - 21:00" -> 20:00)
  const t = /^(\d{1,2}):(\d{2})/.exec(formatHour(cls));
  if (t) d.setHours(+t[1], +t[2]);
  return d.getTime();
}

// Classes grouped by date, oldest first (undated ones last). Each item keeps
// its original index, because the links (#/class/<index>) use the file order.
export function classesByDate(classes) {
  const sorted = classes
    .map((cls, i) => ({ cls, i, ts: classTimestamp(cls) }))
    .sort((a, b) => (a.ts ?? Infinity) - (b.ts ?? Infinity) || a.i - b.i);
  const groups = [];
  for (const item of sorted) {
    const key = String(item.cls.date ?? '').trim();
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(item);
    else groups.push({ key, items: [item] });
  }
  return groups;
}

// A line with no letters (e.g. "5/5/4/4/3") is a rep scheme for the exercise above it.
export const isRepScheme = (line) => !/[a-z]/i.test(line);

// A rep scheme that changes each round, at the end of a line: "BB RDL 6/5/5/4/3".
// Needs at least 3 numbers, so "8/8 DB Curl" (per side) isn't one.
const ROUND_SCHEME = /(\d+(?:\s*\/\s*\d+){2,})\s*$/;

// Splits "BB RDL 6/5/5/4/3" into { text: "BB RDL ", steps: ["6","5","5","4","3"] }.
export function splitScheme(line) {
  const m = ROUND_SCHEME.exec(line);
  if (!m) return { text: line, steps: null };
  return { text: line.slice(0, m.index), steps: m[1].split('/').map((n) => n.trim()) };
}
