---
name: "update-workouts-json"
description: "Update workouts.json from the Arbox publish-workout page: convert the week's workouts to the JSON structure, drop entries older than today-2 days, review the issues found with the user, then offer the file as a download, by email, or loaded into the app. Communicates in Hebrew."
---

# Update workouts.json from Arbox

## Language

Communicate with the user in Hebrew throughout, whatever language they start the skill in: progress messages, the issues list, questions and their options, errors and the final report. If the user asks for another language, switch to it.

- Label the delivery options "הורדת הקובץ", "שליחת הקובץ במייל" and "טען אימונים לאפליקציה".
- Write the email subject and body in Hebrew too.
- Don't translate the contents of workouts.json. Workout names, exercise text, keys and `type` values stay exactly as the rules below say. When quoting them in a message, keep them in the original language.

## Steps

1. **Get the current file.** Download it with curl:
   `curl -sSL -o workouts.json https://raw.githubusercontent.com/limormerom/remove-workouts/main/workouts.json`
   (web page: https://github.com/limormerom/remove-workouts/blob/main/workouts.json).
   Structure reference: this same downloaded file (https://github.com/limormerom/remove-workouts/blob/main/workouts.json). Look at its existing entries for the structure before converting the cards. Don't look for a copy on the user's computer. Where the file and the rules below differ, follow the rules. If the download fails, tell the user and stop, because the existing entries can't be merged without it.

2. **Read the workouts from Arbox.** Open https://manage.arboxapp.com/publish-workout in the user's Chrome (use the tab the user has open). The calendar is inside a cross-origin iframe: get_page_text, read_page and JavaScript can't see the cards, and the API response isn't readable. Read the cards from screenshots instead:
   - Note the week shown in the header (e.g. "Dec 20 — 26, 2026"). Days run right to left (ראשון = Sunday on the right, שבת = Saturday on the left).
   - Zoom into the left and right halves of the screen, then scroll down and zoom again to read the lower cards and any text cut off at the bottom of the screen. Zoom tightly on Hebrew lines to read them accurately.
   - Card title = workout `name`. Ignore the category line ("Metcon - General", "Strength - General").
   - Keep a day's workouts in the order they appear on the page, top to bottom.
   - Copy exercise text exactly, including typos (e.g. "Dedlift", "Srict", "Nerrow"). The one exception is a backslash in a set or rep count, which becomes a slash: `8\8` → `8/8`, `12\12` → `12/12`.

3. **Convert each card** using the rules below. Then merge it in: new dates are added, and a date that already exists is replaced by what the page shows. Also apply the rules to the entries already in the file, so the whole file is consistent.

4. **Prune.** Delete every date key earlier than today − 2 days (dates are `dd/mm/yyyy`). Sort the keys by date. Write the JSON with `ensure_ascii=False` and indent 2, then check that it parses.

5. **Review the issues with the user.** This comes before anything is done with the file: no download, email or app upload, and no delivery options offered, until the user has gone over every issue and approved it.
   - List every error, mistake or doubt found in the file, numbered. For each one give the date, workout name and section, what the card says, what is in the file now, and a suggested fix if there is one. Include:
     - likely mistakes on the card, such as a rep scheme with more sets than the times allow, missing reps or times, and likely typos (group repeated typos into one item)
     - text that was hard to read on screen
     - sections that didn't clearly match a type, and any value that was assumed or filled in from a default
     - anything changed from the card, such as backslashes converted to slashes
   - Ask the user to approve each item as it is or to say what to change, and wait for the answer. One reply can cover all the items ("approve all", "מאשר/ת הכול"). An item the user didn't mention isn't approved: ask about it again.
   - Apply the corrections, check that the JSON still parses, and show what changed. If a correction raises a new issue, review that one too.
   - If no issues were found, say so and ask the user to approve the file before continuing.
   - If the file changes after approval, review the change with the user before delivering it.

6. **Deliver.** Only after the user has approved all the issues in step 5, ask how they want the file, with these options (they can pick more than one). Don't send, email or upload the file before they answer.
   1. **Download the file:** send it with SendUserFile.
   2. **Send the file by email:** ask for the "to" email address, and wait for the answer. Never assume an address or reuse one from an earlier run. Then send it with the Gmail connector's send_message, using the details below.
   3. **טען אימונים לאפליקציה:** load the file into the app, using the steps below.

   Email details:
   - to: the address the user gave
   - subject: `קובץ workouts.json מעודכן – <first date>–<last date>`
   - a short body listing the dates that were added and removed
   - attach workouts.json using a `sha256:<hash>:<path>` file reference, mimeType application/json

   App upload steps (טען אימונים לאפליקציה):
   1. Open https://re-move-test.netlify.app/#/upload in the user's Chrome. The app runs on the user's computer, so curl and WebFetch can't reach it. If the page doesn't load, tell the user the app isn't running, ask them to start it, and offer the download meanwhile.
   2. Load the file into the page's file input ("בחירת קובץ"). Don't click it: that opens a file picker you can't see. chrome_file_upload can't upload files Claude created from the side panel, so set the file with chrome_javascript_tool, pasting the full, unchanged contents of the approved workouts.json as `data`:
      ```
      const data = <contents of workouts.json>;
      const inp = document.querySelector('input[type=file]');
      const dt = new DataTransfer();
      dt.items.add(new File([JSON.stringify(data, null, 2)], 'workouts.json', { type: 'application/json' }));
      inp.files = dt.files;
      inp.dispatchEvent(new Event('change', { bubbles: true }));
      ```
   3. The page shows a preview ("תצוגה מקדימה") with the number of workouts ("N שיעורים"). Check that N equals the total number of workouts in the file, and that the names under each date shown match. Nothing is published yet.
   4. **Stop here. The user does the confirmation.** Never click "פרסום" (publish), by click, key press or script. Leave the preview open in the tab, don't navigate away, and tell the user whether it matches the file, that publishing replaces all the workouts in the app, and that they should click "פרסום" to publish or "ביטול" to cancel.

## Structure

```
{
  "dd/mm/yyyy": [
    { "name": "<card title>", "parts": [ <part>, ... ] }
  ]
}
```

Keys in a part, in this order: `label`, `type` (left out when it is Power), `interval`, `rest`, `total`, then either `exercises` (list of strings) or `options` (list of lists).

- **label**: the section number, written as a JSON number (not a string): A=1, B=2, C=3, and so on. Also convert any letter labels in entries already in the file.
- **"Every M:SS for T:TT"** gives `interval` M:SS and `total` T:TT. Don't keep that line as an exercise.
- **OR**: when a section has alternatives separated by OR, use `options`, with one inner list for each alternative.
- **Rep scheme on its own line** (e.g. `7/5/5/4/4`): append it to each exercise or option it applies to, e.g. `"BB Deadlift 7/5/5/4/4"`.
- **Hebrew notes** (lines with `*`): write them as `*text*`. Join a note that wraps onto two lines into one. A note directly under an exercise is appended to that exercise after `\n`, e.g. `"8 BB Hip Thrust\n*עצירה של 2 שניות כל חזרה*"`. An inline note on the same line stays where it is (`"6 Sumo BB Good Morning *כבד*"`).
- "R+L" on its own line belongs to the line above it: `"30 Sec Side Plank R+L"`.

### parts.type

For every type: don't keep the format's description lines as exercises. Turn them into `interval`, `rest` and `total` instead.

- **Power** (default): leave the `type` key out.
- **Descending**: the section uses a descending rep scheme such as `7/5/5/4/4`, `5/5/5/4/4` or `8/6/6/5/5`. A scheme has three or more numbers separated by /. A per-side count like `5/5` or `8/8` doesn't count. Check only the exercise text, before any `\n` note.
  ```
  { "label": 1, "type": "Descending", "interval": "2:00", "total": "10:00",
    "options": [["BB Deadlift 7/5/5/4/4"], ["BB Bench Press 7/5/5/4/4"]] }
  ```
- **EMOM** (Every Minute on the Minute): `interval` = work time, `rest` = rest time, `total` = the stated total. Drop the lines "EMOM", "1:00 For 25:00" and "40 Sec Work 20 Sec Rest".
  ```
  { "label": 2, "type": "EMOM", "interval": "0:40", "rest": "00:20", "total": "25:00",
    "exercises": ["1. DB Thruster", "2. Push Ups", "3. Single Leg Plate Jumps 20+20", "4. Band Pull Apart", "5. Plate Russian Twist"] }
  ```
- **AMRAP** (As Many Rounds/Reps As Possible): "N Min AMRAP XK" gives `interval` N:00 and `total` N×K. "S Sec Rest" gives `rest`. Drop the description lines, along with the note about resting as little as possible ("*כמה שפחות מנוחה תוך כדי*").
  ```
  { "label": 2, "type": "AMRAP", "interval": "6:00", "rest": "00:30", "total": "24:00",
    "exercises": ["50M Run", "5 Squat Jumps", "5/5 KB Single Arm Swing", "5 Pull Ups/Ring Row", "5 Reverse Burpee", "5/5 V Ups"] }
  ```
- **Swap**: "MM:SS XK" with numbered blocks (1., 2.) gives `interval` MM:SS, `total` MM:SS×K, and `rest` from a "*N Min Rest*" line. Each numbered block becomes one exercise string, with its lines joined by `\n`. Drop the "10:00 X2" and rest lines.
  ```
  { "label": 2, "type": "Swap", "interval": "10:00", "rest": "02:00", "total": "20:00",
    "exercises": ["1.\n200M Run\n10 DB Renagad Row (Total)\n10 Burpee\n10 Squat Jumps\n10 DB Kneeling To Stand Transition (Total)\n10 Sit Ups",
                  "2.\n100M Run\n16 DB Renagad Row (Total)\n16 Burpee\n16 Squat Jumps\n16 DB Kneeling To Stand Transition (Total)\n16 Sit Ups"] }
  ```
- **For Time** (time-cap workouts): "N Min Time Cap" gives `total` N:00, with no `interval` or `rest`. Drop the "For Time" and "Time Cap" lines, including a combined "For Time (25 Min Time Cap)" line. Put the run first, then the rep ladder (e.g. `10-20-10-20-10`), then the other exercises in page order.
  ```
  { "label": 2, "type": "For Time", "total": "25:00",
    "exercises": ["100M Run", "10-20-10-20-10", "BB Deadlift 50%", "KB Swing", "Slam Ball", "Push Press", "V Ups"] }
  ```
- **TABATA**: the section is headed "TABATA". When the card gives no times, use the defaults: `interval` "0:20", `rest` "0:10", `total` "04:00", written exactly like that. If the card states its own times, use those instead. Drop the "TABATA" line.
  ```
  { "label": 3, "type": "TABATA", "interval": "0:20", "rest": "0:10", "total": "04:00",
    "exercises": ["1. Sit Ups", "2. Hollow Hold"] }
  ```

Time formats: `interval` and `total` are M:SS ("0:40", "6:00", "12:30"). `rest` is MM:SS ("00:20", "02:00"). The TABATA defaults are the exception: keep them as written above.

## Report

In Hebrew, tell the user which dates were added and removed together with the issues list in step 5. If they chose email, confirm once it was sent and to which address. If they chose the app upload, say that the preview is loaded and waiting for them to confirm. Never report it as published unless the page shows that it was.