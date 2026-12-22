---
name: update-workouts-json
description: Updates workouts.json from Arbox publish-workout using the latest repo schema (numeric labels, optional type/rest fields), prunes entries older than today - 2 days, exports the updated JSON file, and emails it to an address the user gives.
---

# Update Workouts JSON Skill

## Workflow
1. **Fetch existing JSON:** Read `https://raw.githubusercontent.com/limormerom/remove-workouts/main/workouts.json`.
2. **Convert new workouts:** Extract all workouts from the Arbox `publish-workout` view (`DD/MM/YYYY` keys) into the latest repository schema:
   - `name`: Session name (`Re - Strength`, `Re-Power`, `Re-Building`, `FBW`).
   - `parts`: Array of objects with:
     - `label`: Numeric part index (`1`, `2`, `3`, ...).
     - `type` (optional): Workout modality when present (`Descending`, `AMRAP`, `EMOM`, `For Time`, `Swap`).
     - `interval` / `rest` / `total`: Timing strings (`M:SS` or `MM:SS`) when present. Omit all three for an untimed part.
       - `interval`: the work time of one round.
       - `rest`: rest **after each round**, never folded into `interval` (e.g. "6 Min AMRAP X4, 30 Sec Rest" → `interval: "6:00"`, `rest: "00:30"`).
       - `total` for `EMOM`: rounds × (interval + rest), the last rest included (e.g. 40s work / 20s rest × 25 → `interval: "0:40"`, `rest: "00:20"`, `total: "25:00"`).
       - `total` for every other type: rounds × interval, work only, with no rests in it (the 6 Min AMRAP X4 above → `total: "24:00"`).
       - `total` must divide evenly into rounds, or the app rounds down and warns.
     - `exercises` or `options`: Array of exercise strings, or nested option arrays for `OR` tracks.
       - `\n` inside a string starts a new row on screen (e.g. a Swap round `"1.\n200M Run\n10 Burpee"`).
       - Hebrew text between asterisks (`*כבד*`) is a note. So is a whole line between asterisks (`*2 Min Rest*`). Keep these exactly as Arbox writes them.
       - To give an option a heading (e.g. a body part), write it as `{ "title": "Upper body", "exercises": [...] }` instead of a plain array.
3. **Prune stale entries:** Parse `DD/MM/YYYY` keys and remove any entry strictly earlier than `today - 2 days`.
4. **Merge & export:** Upsert new dates, sort keys chronologically, write UTF-8 `workouts.json`, and provide it for download.
5. **Deliver via Gmail:** Ask the user which email address to send it to (never assume or reuse an address that isn't given in this run), then compose or send an email to that address referencing the updated `workouts.json` (note that the Gmail API tool in this session does not support binary file attachments, so attach manually in Gmail if needed).
