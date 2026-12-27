# RE MOVE – Gym Workouts

A small web app that shows the gym's class workouts and runs an interval timer
for each part of a class. Coaches upload the week's workouts from the app
itself, as a JSON file.

It is a React + TypeScript app built with Vite, hosted on Netlify, with a
Netlify Function for the workouts data.

## Running it

Needs Node 20.19 or later (Netlify builds with Node 22).

```bash
npm install
npm run dev          # Netlify dev: the app and the functions, on http://localhost:8888
npm run build        # type-check, then the static site in apps/web/dist
npm run typecheck    # the app, the shared package and the functions
npm run format       # Prettier (format:check to only check)
```

`npm run dev` runs `netlify dev`, which serves the Vite app and the functions
together, and gives the functions a local Netlify Blobs store.

To put it on a phone or tablet as an app, open the site and use
**Add to Home Screen**: it then opens full screen, without browser bars
(`manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`).

## Layout

| Path | What it is |
|---|---|
| `apps/web/` | The React app (Vite). `src/screens/` has a folder per page, each with its own `components/`, `hooks/` and `utils/` |
| `apps/web/public/` | Icons, logo and `manifest.webmanifest` |
| `packages/shared/` | Code used by both the app and the functions: the models and `workoutParser.ts`, which reads and validates the workouts JSON |
| `netlify/functions/workouts/` | `GET /api/workouts` (the classes), `GET /api/workouts/source` (the stored JSON), `PUT /api/workouts` (replace it), `PUT /api/workouts/day/:date` (replace one day, `yyyy-mm-dd`) |
| `netlify.toml` | Build, publish folder, functions and dev settings |
| `workouts.json` | Kept for the `update-workouts-json` skill, which reads it from `main`. The app does not use it |

## Where the workouts live

The workouts are stored in a [Netlify Blobs](https://docs.netlify.com/blobs/overview/)
store (`workouts`, key `current`), not in the repository. Until the first
upload, the function serves `netlify/functions/workouts/seed.json`.

`GET /api/workouts` is cached on Netlify's CDN for up to a minute; an upload
clears that cache, so the new workouts show at once.

## The pages

The app uses hash routing (`#/class/…`), so it needs no redirect rules.

1. **Home** (`#/`) – today's classes. **Week** (`#/week`) shows every class
   from the start of this week (Sunday) on, grouped by day, oldest first.
2. **Class** (`#/class/:classId`) – the class's parts as cards. In landscape
   (TV, or a phone held sideways) the parts sit side by side and the text grows
   to fill the screen. Re-Power and Re-Building classes also have a TABATA timer
   (`#/class/:classId/tabata`); its button is hidden for now
   (`IS_TABATA_BUTTON_SHOWN` in `ClassScreen.tsx`).
3. **Part (timer)** (`#/class/:classId/part/:partIndex`) – the clock, round
   counter and "total left" on the left, the exercises on the right.
   - **Start / Pause / Resume** and **Reset** buttons; on a keyboard,
     `Space` starts or pauses and `R` resets.
   - **דילוג לסט הבא** (or `N`) skips to the next round. When the part ends,
     **מעבר לסט הבא** opens the next part.
   - During the last round, the next part's exercises are previewed under the
     exercises.
   - A beep at each new round, a low beep when a rest starts, and three beeps
     at the end. On Safari, music from other apps is turned down briefly on each beep.
   - One minute after the part ends, the app goes back to the class page
     (unless the timer was started again or reset).
4. **Manage the week** (`#/upload`) – pick a JSON file. The app shows a preview of the
   week, and **Publish** stores it. Until a file is
   picked, the page shows the published plan. Either way, each day has an edit
   button.
5. **Edit a day** (`#/upload/day/:date`) – add, change or remove the day's
   classes, parts and exercises. **Save** publishes that day at once and leaves
   the other days as they are. For a picked file that is not published yet
   (`#/upload/draft/day/:date`), it only changes the preview.

Tapping a class or part card also switches the browser to full screen, where
the browser supports it (not on iPhone – use Add to Home Screen there).

The screen is kept on on every page except Home (Screen Wake Lock, where the
browser supports it).

## Deploying

Netlify builds every push: `npm run build`, publishing `apps/web/dist`, with the
functions from `netlify/functions`. Pull requests get a deploy preview.

The production site needs:

- The repository linked, with the build settings from `netlify.toml` (no
  settings to change in the Netlify UI).

Netlify Blobs needs no setup. Each site has its own store, so a new production
site starts from `seed.json` until the first upload.

## `workouts.json`

The top level is keyed by date (`dd/mm/yyyy`). Each date holds a list of
classes; each class has a list of parts.

```json
{
  "20/12/2026": [
    {
      "name": "Re - Strength",
      "parts": [
        {
          "label": 1,
          "interval": "2:30",
          "total": "12:30",
          "exercises": ["BB Back Squat 7/5/5/4/4", "8 DB Strict Press"]
        },
        {
          "label": 2,
          "type": "AMRAP",
          "interval": "6:00",
          "rest": "0:30",
          "total": "24:00",
          "exercises": ["50M Run", "5 Squat Jumps", "5 Reverse Burpee"]
        }
      ]
    }
  ]
}
```

### Class fields

| Field | Meaning |
|---|---|
| `name` | Class name |
| `parts` | List of parts (below) |

### Part fields

| Field | Meaning |
|---|---|
| `label` | Part number (`1`, `2`, …) or short label, shown on the class page |
| `title` | Optional – a name for the part |
| `type` | Optional – how the part is timed and shown (see below) |
| `interval` | Length of one round, `m:ss` (e.g. `"2:30"`) |
| `total` | Length of the whole part, `m:ss`. Rounds = total ÷ interval |
| `rest` | Optional rest after each round, `m:ss` (e.g. `"0:30"`) |
| `exercises` | List of exercise lines |
| `options` | Instead of `exercises`: several lists, shown with **OR** between them. An option can be `{ "title": "Upper body", "exercises": [...] }` to give it a heading |

- A part with only `total` (no `interval`) runs as one countdown of the total.
- A part with neither `interval` nor `total` is shown on the class page, but has
  no timer.
- When the interval is a whole number of minutes, the total is shown in minutes
  (`Total 24 min`); otherwise as `m:ss`.

#### Option headings

With exactly two options and no `title`, each option is headed **Lower Body**
or **Upper Body**, guessed from its exercise names (squat, deadlift, lunge… or
press, row, curl…; core moves such as plank count for neither). On Friday
Re-Power classes the headings are fixed per part (Lower/Lower, Upper/Upper,
Lower/Upper). With three or more options they are headed Option 1, Option 2, …
An exercise that appears in every option is shown once, under **Both Options**.
The rules are in `apps/web/src/utils/exerciseUtils.ts`.

### Rest

With `rest`, a small **Rest** window counts down after each round; when it ends,
the next round starts. Unless the type is EMOM, there is no rest after the last
round, and the rests come on top of the total (`"Total left"` on the timer
counts them in).

### Types

| `type` | Behaviour |
|---|---|
| *(empty)* | The usual timer |
| `EMOM` | **Every Minute on the Minute**<br/>Every round is interval + rest, and `total` **includes** the rests (also the one after the last round). Rounds = total ÷ (interval + rest). One exercise is highlighted each round, looping back to the first. |
| `AMRAP` | **As Many Rounds/Reps As Possible**<br/>`total` is the work only; rests come on top. |
| `Descending` | In schemes like `7/5/5/4/4`, the current round's number is highlighted. |
| `Swap` | One exercise is highlighted each round (the next one each time). |
| `TABATA` | One exercise is highlighted each round, looping back to the first. |
| `For Time` | Every exercise line gets its own box on the timer page. |

The type is matched regardless of case and spacing. Except for `Descending` and
`Swap`, a part's type is shown instead of its label on the class page, and above
the timing line on the timer page.

### Writing exercise lines

| You write | You get |
|---|---|
| `"BB RDL 6/5/5/4/3"` | A scheme of 3+ numbers at the end of a line: the current round's number is highlighted on the timer |
| `"5/5/4/4/3"` (a line with no letters) | Added to the box of the exercise above it (except in `For Time`) |
| `"*2 Min Rest*"` | A note: never highlighted as the round's exercise |
| `"200M Run\n10 Burpee"` | `\n` starts a new line inside the same box (in `For Time`, separate boxes) |

Text is always shown as plain text – HTML such as `<br>` appears as written.
