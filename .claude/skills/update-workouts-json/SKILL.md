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
     - `interval` / `rest` / `total`: Timing strings when present.
     - `exercises` or `options`: Array of exercise strings (preserving newline-separated Hebrew notes) or nested option arrays for `OR` tracks.
3. **Prune stale entries:** Parse `DD/MM/YYYY` keys and remove any entry strictly earlier than `today - 2 days`.
4. **Merge & export:** Upsert new dates, sort keys chronologically, write UTF-8 `workouts.json`, and provide it for download.
5. **Deliver via Gmail:** Ask the user which email address to send it to (never assume or reuse an address that isn't given in this run), then compose or send an email to that address referencing the updated `workouts.json` (note that the Gmail API tool in this session does not support binary file attachments, so attach manually in Gmail if needed).
