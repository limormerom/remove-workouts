# RE MOVE – Gym Workouts

A small web app that shows the gym's class workouts and runs an interval timer
for each part of a class. It is plain HTML, CSS and JavaScript: no build step,
no libraries. All workouts come from one file, `workouts.json`.

## Running it

The page loads `workouts.json` with `fetch`, so it must be served over HTTP:

```
python serve.py          # then open http://localhost:8765
python serve.py 9000     # another port
```

`serve.py` sends every file with `Cache-Control: no-store`, so a normal refresh
always shows your latest edits. (`python -m http.server 8765` works too.)

If `index.html` is opened straight from disk (`file://`), the browser blocks the
fetch, and the page asks you to pick `workouts.json` by hand.

To put it on a phone or tablet as an app, open the site and use
**Add to Home Screen**: it then opens full screen, without browser bars
(`manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`).

## Files

| File | What it is |
|---|---|
| `index.html` | The page shell |
| `app.js` | All the app logic: loading, pages, timer, sounds |
| `styles.css` | All the styling, including the landscape (TV) layout |
| `workouts.json` | The workouts – the only file to edit day to day |
| `serve.py` | Local preview server |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png`, `logo-light.webp` | App icon, home-screen install, logo |

## The pages

1. **Home** – classes grouped by day, oldest first. Only classes dated **today
   or later** are shown.
2. **Class** – the class's parts as cards. In landscape (TV, or a phone held
   sideways) the parts sit side by side and the text grows to fill the screen.
3. **Part (timer)** – the clock, round counter and "total left" on the left,
   the exercises on the right.
   - **Start / Pause / Resume** and **Reset** buttons; on a keyboard,
     `Space` starts or pauses and `R` resets.
   - A beep at each new round, a low beep when a rest starts, and three beeps
     at the end.
   - The screen is kept awake while the timer runs.
   - One minute after the part ends, the app goes back to the class page
     (unless the timer was started again or reset).

Tapping a class or part card also switches the browser to full screen, where
the browser supports it (not on iPhone – use Add to Home Screen there).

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
          "label": "A",
          "interval": "2:30",
          "total": "12:30",
          "exercises": ["BB Back Squat 7/5/5/4/4", "8 DB Strict Press"]
        },
        {
          "label": "B",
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
| `label` | Short label shown on the class page (`A`, `B`, …) |
| `type` | Optional – how the part is timed and shown (see below) |
| `interval` | Length of one round, `m:ss` (e.g. `"2:30"`) |
| `total` | Length of the whole part, `m:ss`. Rounds = total ÷ interval |
| `rest` | Optional rest after each round, `m:ss` (e.g. `"0:30"`) |
| `exercises` | List of exercise lines |
| `options` | Instead of `exercises`: several lists, shown with **OR** between them |

- A part with only `total` (no `interval`) runs as one countdown of the total.
- A part with neither `interval` nor `total` is shown on the class page, but has
  no timer.
- When the interval is a whole number of minutes, the total is shown in minutes
  (`Total 24 min`); otherwise as `m:ss`.

### Rest

With `rest`, a small **Rest** window counts down after each round; when it ends,
the next round starts. Unless the type is EMOM, there is no rest after the last
round, and the rests come on top of the total (`"Total left"` on the timer
counts them in).

### Types

| `type` | Behaviour |
|---|---|
| *(empty)* | The usual timer |
| `EMOM` | Every round is interval + rest, and `total` **includes** the rests (also the one after the last round). Rounds = total ÷ (interval + rest). One exercise is highlighted each round, looping back to the first. |
| `AMRAP` | `total` is the work only; rests come on top. |
| `Descending` | In schemes like `7/5/5/4/4`, the current round's number is highlighted. |
| `Swap` | One exercise is highlighted each round (the next one each time). |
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
