'use strict';

const app = document.getElementById('app');
let data = null;
let leaveCurrentView = null; // cleanup for the player (timer, wake lock, listeners)

/* ---------------- helpers ---------------- */

// Tiny DOM builder. Text is always set with textContent, so data can't inject HTML.
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value);
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

// "2:30" -> 150000 ms
function parseTime(text) {
  const m = /^(\d+):([0-5]\d)$/.exec(String(text).trim());
  if (!m) throw new Error(`Invalid time "${text}" (use m:ss, e.g. 2:30)`);
  return (Number(m[1]) * 60 + Number(m[2])) * 1000;
}

// ms -> "2:30" (rounded up, so the clock shows 2:30 until a full second has passed)
function formatTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// Part "type" (empty = the usual timer):
//   EMOM       – each round is work + rest, and "total" includes the rests;
//                the exercises are highlighted one per round, in a loop.
//   AMRAP      – "total" is the work only; the rests come on top of it.
//   Descending – rep schemes like 7/5/5/4/4 show the current round's number.
//   Swap       – the exercises are highlighted one per round.
//   For Time   – every line of the exercises gets its own box.
function partType(part) {
  return String(part.type ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function partInfo(part) {
  // A part has either "exercises" (one list) or "options" (lists separated by OR).
  const options = part.options ?? [part.exercises ?? []];
  const type = partType(part);
  // A part with no times (e.g. a Tabata finisher) is shown, but has no timer.
  if (!part.interval && !part.total) return { untimed: true, options, type };
  // Only a total (e.g. "24 Min AMRAP"): one countdown of the whole total.
  const interval = parseTime(part.interval ?? part.total);
  const total = parseTime(part.total ?? part.interval);
  // Optional "rest": a rest after each round
  // (e.g. "6 Min AMRAP X4, 30 Sec Rest": interval 6:00, rest 0:30).
  const rest = part.rest ? parseTime(part.rest) : 0;
  // EMOM: the total is made of whole work + rest rounds, the last rest included.
  // Otherwise the total is the work only, and there is no rest after the last round.
  const emom = type === 'emom';
  const cycle = emom ? interval + rest : interval;
  const rounds = Math.max(1, Math.floor(total / cycle));
  if (total % cycle !== 0) {
    console.warn(`Part ${part.label}: total ${part.total} is not a multiple of ${formatTime(cycle)}; using ${rounds} rounds.`);
  }
  const restAfterLast = emom && rest > 0;
  // Whole length of the part, rests included.
  const duration = rounds * interval + (rounds - (restAfterLast ? 0 : 1)) * rest;
  // A whole-minute interval shows the total in minutes ("24 min").
  const inMinutes = interval % 60000 === 0 && total % 60000 === 0;
  return { interval, total, rounds, rest, restAfterLast, duration, options, type,
    intervalText: formatTime(interval),
    totalText: inMinutes ? `${total / 60000} min` : formatTime(total),
    durationText: formatTime(duration) };
}

// "0:20" -> "20 sec", "2:30" -> "2:30"
function shortTime(ms) {
  return ms < 60000 ? `${ms / 1000} sec` : formatTime(ms);
}

// "14/11/2026" -> "Sat · 14/11/2026" (weekday added when the date is valid)
function formatDate(text) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(text ?? '').trim());
  if (!m) return text || '';
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  const day = d.toLocaleDateString('en-GB', { weekday: 'short' });
  return `${day} · ${text.trim()}`;
}

// Date & time line for a class; empty values are skipped.
// "20:00 - 21:00" -> "20:00–21:00" ("time" is still accepted from older files)
function formatHour(cls) {
  return String(cls.hour ?? cls.time ?? '').trim().replace(/\s*-\s*/, '–');
}

function whenView(cls) {
  const bits = [formatDate(cls.date), formatHour(cls)].filter(Boolean);
  if (!bits.length) return null;
  return el('div', { class: 'when' },
    bits.flatMap((b, i) => (i ? [el('span', { class: 'sep' }, '·'), b] : [b])));
}

// Line under a part label, e.g. "Every 2:30 · 5 rounds · Total 12:30"
function partMetaView(part, info) {
  const num = (x) => el('span', { class: 'num' }, x);
  const lead = part.title && [el('span', { class: 'part-title' }, part.title), ' · '];
  if (info.untimed) return el('span', { class: 'part-meta' }, lead);
  // Only a total given: a single countdown.
  if (!part.interval) {
    return el('span', { class: 'part-meta' }, lead, 'Total ', num(info.totalText));
  }
  const timing = ['Every ', num(info.intervalText),
    info.rest > 0 && [' · ', num(shortTime(info.rest)), ' rest']];
  return el('span', { class: 'part-meta' }, lead,
    timing, ' · ', num(info.rounds), ' rounds · Total ', num(info.totalText));
}

// The type to show for a part (EMOM, AMRAP, For Time…); none for an empty
// type, Descending or Swap.
function shownType(part) {
  const type = partType(part);
  return type && type !== 'descending' && type !== 'swap' ? String(part.type).trim() : '';
}

// The badge on a part card: the shown type, otherwise the label (A, B…).
function partBadge(part) {
  const type = shownType(part);
  return type
    ? el('span', { class: 'part-label is-type' }, type)
    : el('span', { class: 'part-label' }, part.label);
}

function brandHeader() {
  return el('header', { class: 'brand' },
    el('a', { href: '#/' }, el('img', { class: 'logo', src: 'logo-light.webp', alt: 'RE MOVE' })),
    el('div', { class: 'tagline', lang: 'he', dir: 'rtl' }, 'כוח · סיבולת · שיקום'));
}


function optionsView(options) {
  const nodes = [];
  options.forEach((list, i) => {
    if (i > 0) nodes.push(el('div', { class: 'or' }, 'OR'));
    nodes.push(el('ul', {}, list.map((ex) => el('li', {}, ex))));
  });
  return el('div', { class: 'options' }, nodes);
}

// "*text*" is a note, not an exercise.
const isNote = (line) => /^\*[^]*\*$/.test(String(line).trim());

// A line with no letters (e.g. "5/5/4/4/3") is a rep scheme for the exercise above it.
const isRepScheme = (line) => !/[a-z]/i.test(line);

// A rep scheme that changes each round, at the end of a line: "BB RDL 6/5/5/4/3".
// Needs at least 3 numbers, so "8/8 DB Curl" (per side) isn't one.
const ROUND_SCHEME = /(\d+(?:\s*\/\s*\d+){2,})\s*$/;

// Text with its round scheme split into one span per round, so the player can
// highlight the current round's number.
function schemeText(line) {
  const m = ROUND_SCHEME.exec(line);
  if (!m) return [line];
  const steps = m[1].split('/').map((n) => n.trim());
  const nodes = [];
  steps.forEach((n, i) => {
    if (i) nodes.push(el('span', { class: 'rep-sep' }, '/'));
    nodes.push(el('span', { class: 'rep-step' }, n));
  });
  return [line.slice(0, m.index), el('span', { class: 'rep-steps' }, nodes)];
}

// Part view: one box per exercise; rep-scheme lines stay in the box of the
// exercise above them. With OR, a yellow "OR" separates the alternatives.
// With "separate" (For Time), every line gets its own box: rep schemes such as
// "10-20-10-20-10" aren't joined to the line above, and "\n" lines are split.
function exerciseBoxesView(options, separate = false) {
  const nodes = [];
  options.forEach((list, i) => {
    if (i > 0) nodes.push(el('div', { class: 'ex-or' }, 'OR'));
    const boxes = [];
    const lines = separate ? list.flatMap((line) => String(line).split('\n')).filter((l) => l.trim()) : list;
    for (const line of lines) {
      const last = boxes[boxes.length - 1];
      if (last && !separate && isRepScheme(line)) last.append(el('span', { class: 'reps' }, schemeText(line)));
      // A line like "*2 Min Rest*" is a note: never highlighted as an exercise.
      else boxes.push(el('div', { class: isNote(line) ? 'ex-box note' : 'ex-box' }, el('span', {}, schemeText(line))));
    }
    nodes.push(el('div', { class: 'ex-group' }, boxes));
  });
  return el('div', { class: 'ex-boxes' }, nodes);
}

/* ---------------- loading ---------------- */

async function load() {
  try {
    const res = await fetch('workouts.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    start(await res.json());
  } catch (err) {
    console.warn('Could not fetch workouts.json:', err);
    showFilePicker();
  }
}

// When the page is opened by double-clicking index.html (file://), browsers block
// fetch(). In that case, let the user pick workouts.json by hand.
function showFilePicker(errorText) {
  const input = el('input', { type: 'file', accept: '.json,application/json' });
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    file.text()
      .then((text) => start(JSON.parse(text)))
      .catch((err) => showFilePicker(`Couldn't read that file: ${err.message}`));
  });

  app.replaceChildren(
    brandHeader(),
    el('div', { class: 'page' },
      el('div', { class: 'notice' },
        el('p', {}, 'The browser blocked loading ', el('code', {}, 'workouts.json'),
          ' automatically (this happens when the page is opened straight from a file).'),
        el('p', {}, 'Pick the file below, or run ', el('code', {}, 'python3 -m http.server 8765'),
          ' in this folder and open ', el('code', {}, 'http://localhost:8765'), '.'),
        errorText && el('p', { class: 'error' }, errorText),
        el('label', {}, 'Choose workouts.json', input),
      ),
    ),
  );
}

// Start of today (local time), so today's classes are still shown.
function startOfToday() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

// "14/11/2026" -> timestamp of that day; null when it isn't a valid date.
function dayTimestamp(text) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(text ?? '').trim());
  return m ? new Date(+m[3], +m[2] - 1, +m[1]).getTime() : null;
}

// workouts.json is keyed by date: { "15/12/2026": [ { name, parts, ... } ] }.
// Turn it into one list of classes, each with its "date", keeping only the
// dates from today on. (The older { "classes": [...] } format is still accepted.)
function readClasses(json) {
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
    const day = dayTimestamp(cls.date);
    return day == null || day >= today;
  });
}

function start(json) {
  const classes = readClasses(json);
  if (!classes) {
    showFilePicker('The file has no classes by date.');
    return;
  }
  data = { classes };
  window.addEventListener('hashchange', route);
  route();
}

/* ---------------- routing ---------------- */

function route() {
  if (leaveCurrentView) { leaveCurrentView(); leaveCurrentView = null; }

  const [kind, c, sub, p] = location.hash.replace(/^#\/?/, '').split('/');
  const cls = kind === 'class' ? data.classes[c] : null;

  try {
    if (cls && sub === 'part' && cls.parts[p] && !partInfo(cls.parts[p]).untimed) return renderPlayer(Number(c), Number(p));
    if (cls) return renderClass(Number(c));
    renderHome();
  } catch (err) {
    app.replaceChildren(el('div', { class: 'page' },
      el('a', { class: 'back', href: '#/' }, '← All classes'),
      el('p', { class: 'error' }, `Error in workouts.json: ${err.message}`)));
  }
}

/* ---------------- screen 1: home ---------------- */

// "14/11/2026" + "20:00" -> timestamp; null when there's no valid date.
function classTimestamp(cls) {
  const d = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(cls.date ?? '').trim());
  if (!d) return null;
  // Sort by the start of the hour range ("20:00 - 21:00" -> 20:00)
  const t = /^(\d{1,2}):(\d{2})/.exec(formatHour(cls));
  return new Date(+d[3], +d[2] - 1, +d[1], t ? +t[1] : 0, t ? +t[2] : 0).getTime();
}

// Oldest first; classes without a date go last. Keeps each class's original
// index, because the page links (#/class/<index>) use the order in the file.
function classesOldestFirst() {
  return data.classes
    .map((cls, i) => ({ cls, i, ts: classTimestamp(cls) }))
    .sort((a, b) => (a.ts ?? Infinity) - (b.ts ?? Infinity) || a.i - b.i);
}

// "14/11/2026" -> "Saturday · 14/11/2026"; no date -> "No date"
function dayHeading(text) {
  const date = String(text ?? '').trim();
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(date);
  if (!m) return date || 'No date';
  const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  return `${d.toLocaleDateString('en-GB', { weekday: 'long' })} · ${date}`;
}

// Classes grouped by date, oldest date first (undated ones last).
function classesByDate() {
  const groups = [];
  for (const item of classesOldestFirst()) {
    const key = String(item.cls.date ?? '').trim();
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(item);
    else groups.push({ key, items: [item] });
  }
  return groups;
}

function renderHome() {
  document.title = 'RE MOVE – Workouts';
  app.replaceChildren(
    brandHeader(),
    el('div', { class: 'page' },
      !data.classes.length && el('p', { class: 'notice' }, 'No upcoming classes.'),
      classesByDate().map((group) =>
        el('section', { class: 'day' },
          el('h2', { class: 'day-heading' }, dayHeading(group.key)),
          el('div', { class: 'list' },
            group.items.map(({ cls, i }) =>
              el('a', { class: 'card class-card', href: `#/class/${i}`, onclick: enterFullscreen },
                el('div', {},
                  formatHour(cls) && el('div', { class: 'when' }, formatHour(cls)),
                  el('div', { class: 'name' },
                    cls.name,
                    cls.coach && [el('span', { class: 'sep' }, ' · '), el('bdi', { class: 'coach' }, cls.coach)])),
                el('span', { class: 'arrow', 'aria-hidden': 'true' }, '→')))))),
    ),
  );
}

/* ---------------- screen 2: class ---------------- */

// Landscape screens (TV and phones held sideways) show a class's parts side by
// side, filling the screen.
const tvLayout = window.matchMedia('(orientation: landscape)');

function renderClass(c) {
  const cls = data.classes[c];
  document.title = `RE MOVE – ${cls.name}`;
  app.replaceChildren(
    el('div', { class: 'class-screen' },
      brandHeader(),
      el('div', { class: 'page class-page' },
        el('a', { class: 'back', href: '#/' }, '← All classes'),
        el('h1', { class: 'class-title' },
          cls.name,
          cls.coach && [el('span', { class: 'sep' }, ' · '), el('bdi', { class: 'coach' }, cls.coach)]),
        whenView(cls),
        el('div', { class: 'list parts-grid' },
          cls.parts.map((part, p) => {
            const info = partInfo(part);
            // Parts without times have no timer page, so they aren't links.
            return el(info.untimed ? 'div' : 'a', info.untimed ? { class: 'card part-card' } : {
              class: 'card part-card',
              href: `#/class/${c}/part/${p}`,
              onclick: enterFullscreen,
            },
              el('div', { class: 'part-head' },
                partBadge(part),
                partMetaView(part, info)),
              el('div', { class: 'card-body' }, optionsView(info.options)));
          })),
      ),
    ),
  );
  window.scrollTo(0, 0);

  // In the TV layout, make the exercise text as large as possible, using the
  // same size in every part so the screen looks even.
  const bodies = [...app.querySelectorAll('.card-body')];
  const fitAll = () => {
    const contents = bodies.map((b) => b.firstElementChild);
    if (!tvLayout.matches) {
      contents.forEach((x) => { x.style.fontSize = ''; x.style.flexDirection = ''; });
      return;
    }
    const size = Math.min(...bodies.map((b) => fitText(b, ['column'])));
    contents.forEach((x) => { x.style.fontSize = `${size}px`; });
  };
  window.addEventListener('resize', fitAll);
  requestAnimationFrame(fitAll);
  document.fonts?.ready.then(fitAll);
  leaveCurrentView = () => window.removeEventListener('resize', fitAll);
}

/* ---------------- screen 3: full-screen player ---------------- */

function renderPlayer(c, p) {
  const cls = data.classes[c];
  const part = cls.parts[p];
  const info = partInfo(part);
  document.title = `${cls.name} – ${part.label}`;

  // Timer state
  // "resting": in the rest after a round; "remaining" is what is left of the current phase.
  const t = { round: 1, resting: false, remaining: info.interval, endAt: 0, running: false, done: false, started: false };
  let ticker = null;
  let autoClose = null; // goes back to the class page a while after the part ends

  let heading; // the "Every 2:30 · Rest 30 sec" line, kept on one line
  const clock = el('div', { class: 'clock' });
  const round = el('div', { class: 'round' });
  // Small window that counts down the rest between rounds.
  const restClock = el('div', { class: 'rest-clock' });
  const restPop = el('div', { class: 'rest-pop', role: 'status' },
    el('div', { class: 'rest-label' }, 'Rest'), restClock);
  const totalLeft = el('div', { class: 'total-left' });
  const mainBtn = el('button', { class: 'btn-main', onclick: toggle });
  const resetBtn = el('button', { class: 'btn-ghost', onclick: reset }, 'Reset');
  const exercises = el('div', { class: 'exercise-panel' }, exerciseBoxesView(info.options, info.type === 'for time'));

  const player = el('section', { class: 'player' },
    el('div', { class: 'top-buttons' },
      el('button', { class: 'icon-btn', title: 'Close', 'aria-label': 'Close', onclick: close }, '✕'),),
    el('div', { class: 'clock-panel' },
      shownType(part) && el('span', { class: 'part-label is-type player-type' }, shownType(part)),
      heading = el('div', { class: 'heading' },
        `${part.title ? part.title + ' · ' : ''}${part.interval ? `Every ${info.intervalText}` : `Total ${info.totalText}`}`,
        info.rest > 0 && ` · Rest ${shortTime(info.rest)}`),
      clock, round, totalLeft,
      el('div', { class: 'controls' }, mainBtn, resetBtn)),
    exercises,
    restPop,
  );
  app.replaceChildren(player);

  function now() { return performance.now(); }

  function remainingNow() {
    return t.running ? t.endAt - now() : t.remaining;
  }

  function draw() {
    const rem = remainingNow();
    const resting = t.resting && !t.done;
    // While resting, the round's clock stays at 0:00 and the rest window counts down.
    clock.replaceChildren(t.done ? el('span', { class: 'done-text' }, 'Done!') : formatTime(resting ? 0 : rem));
    restClock.textContent = formatTime(resting ? rem : info.rest);
    player.classList.toggle('resting', resting);
    clock.classList.toggle('done', t.done);
    round.replaceChildren('Round ', el('span', { class: 'n' }, t.round), ` of ${info.rounds}`);
    // Highlight this round's number in schemes like 6/5/5/4/3 (the last number
    // stays on if there are more rounds than numbers).
    for (const scheme of exercises.querySelectorAll('.rep-steps')) {
      const steps = scheme.querySelectorAll('.rep-step');
      const current = t.done ? -1 : Math.min(t.round, steps.length) - 1;
      scheme.classList.toggle('has-current', current >= 0);
      steps.forEach((step, i) => step.classList.toggle('current', i === current));
    }
    // EMOM / Swap: highlight one exercise per round, in a loop.
    if (info.type === 'emom' || info.type === 'swap') {
      for (const group of exercises.querySelectorAll('.ex-group')) {
        const boxes = [...group.querySelectorAll('.ex-box:not(.note)')];
        const current = t.done || !boxes.length ? -1 : (t.round - 1) % boxes.length;
        group.classList.toggle('has-current', current >= 0);
        boxes.forEach((box, i) => box.classList.toggle('current', i === current));
      }
    }
    // Time already done: the earlier rounds (work + rest), then this phase.
    const elapsed = (t.round - 1) * (info.interval + info.rest)
      + (t.resting ? info.interval + info.rest - rem : info.interval - rem);
    const left = t.done ? 0 : info.duration - elapsed;
    totalLeft.textContent = `Total left ${formatTime(left)} / ${info.durationText}`;
    mainBtn.textContent = t.done ? 'Start again' : t.running ? 'Pause' : t.started ? 'Resume' : 'Start';
    player.classList.toggle('paused', t.started && !t.running && !t.done);
    player.classList.toggle('running', t.running);
  }

  // The clock is based on a fixed end time, not on counting ticks, so it
  // never drifts, even if the browser slows timers down in the background.
  function tick() {
    let beepKind = null;
    while (t.running && now() >= t.endAt) {
      if (t.resting && t.round < info.rounds) {
        // Rest is over: the next round starts.
        t.resting = false;
        t.round += 1;
        t.endAt += info.interval;
        beepKind = 'round';
      } else if (!t.resting && info.rest > 0 && (t.round < info.rounds || info.restAfterLast)) {
        // Round is over: rest before the next one (low beep).
        t.resting = true;
        t.endAt += info.rest;
        beepKind = 'rest';
      } else if (t.round < info.rounds) {
        t.round += 1;
        t.endAt += info.interval;
        beepKind = 'round';
      } else {
        t.running = false;
        t.done = true;
        t.remaining = 0;
        beepKind = 'end';
        stopTicker();
        keepAwake(false);
        scheduleAutoClose(t.endAt);
      }
    }
    if (beepKind) beep(beepKind);
    draw();
  }

  // Two minutes after the part ends, go back to the previous (class) page,
  // unless it was started again or reset in the meantime.
  const AUTO_CLOSE_MS = 1 * 60 * 1000;
  function scheduleAutoClose(endedAt) {
    cancelAutoClose();
    autoClose = setTimeout(close, Math.max(0, endedAt + AUTO_CLOSE_MS - now()));
  }
  function cancelAutoClose() { clearTimeout(autoClose); autoClose = null; }

  function startTicker() { stopTicker(); ticker = setInterval(tick, 100); }
  function stopTicker() { clearInterval(ticker); ticker = null; }

  function toggle() {
    unlockAudio();
    if (t.done) resetState();
    if (t.running) {
      t.remaining = t.endAt - now();
      t.running = false;
      stopTicker();
      keepAwake(false);
    } else {
      t.endAt = now() + t.remaining;
      t.running = true;
      t.started = true;
      startTicker();
      keepAwake(true);
    }
    draw();
  }

  function resetState() {
    cancelAutoClose();
    Object.assign(t, { round: 1, resting: false, remaining: info.interval, running: false, done: false, started: false });
  }

  function reset() {
    stopTicker();
    keepAwake(false);
    resetState();
    draw();
  }

  function close() {
    location.hash = `#/class/${c}`;
  }

  const clockPanel = player.querySelector('.clock-panel');
  const fit = () => {
    // Exercise boxes: as large as fits, but never above 60px.
    fitText(exercises, ['column'], 60);
    fitLine(heading, clockPanel);
    fitClock(clockPanel, clock, formatTime(info.interval));
  };
  const onKey = (e) => {
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    else if (e.key === 'r' || e.key === 'R') reset();
  };
  const onVisible = () => { if (document.visibilityState === 'visible' && t.running) keepAwake(true); };

  window.addEventListener('resize', fit);
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onVisible);

  leaveCurrentView = () => {
    stopTicker();
    cancelAutoClose();
    keepAwake(false);
    window.removeEventListener('resize', fit);
    document.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onVisible);
  };

  draw();
  requestAnimationFrame(fit);
  document.fonts?.ready.then(fit); // re-fit once the web fonts have loaded
}

// Keep a line of text on one line: shrink it from its CSS size until it fits
// the panel's width.
function fitLine(line, panel) {
  line.style.fontSize = '';
  let size = parseFloat(getComputedStyle(line).fontSize);
  while (line.scrollWidth > panel.clientWidth && size > 8) {
    size -= 1;
    line.style.fontSize = `${size}px`;
  }
}

// Make the countdown as large as its panel allows, leaving room for the other
// lines (heading, round, total, buttons). Measured with the longest time it will
// show, so the size doesn't jump while counting down.
function fitClock(panel, clock, sample) {
  const saved = [...clock.childNodes];
  clock.textContent = sample;
  clock.style.fontSize = '';
  const style = getComputedStyle(panel);
  const others = [...panel.children].filter((x) => x !== clock);
  const othersH = others.reduce((h, x) => h + x.offsetHeight, 0);
  const gaps = (parseFloat(style.rowGap) || 0) * others.length;
  const stacked = window.matchMedia('(orientation: portrait)').matches;
  const availW = panel.clientWidth;
  const availH = stacked ? window.innerHeight * 0.3 : panel.clientHeight - othersH - gaps;
  let lo = 10, hi = 1000;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    clock.style.fontSize = `${mid}px`;
    if (clock.scrollWidth <= availW && clock.offsetHeight <= availH) lo = mid;
    else hi = mid;
  }
  clock.style.fontSize = `${lo}px`;
  clock.replaceChildren(...saved);
}

// Find the largest font size at which the exercises still fit in their panel.
// When a part has OR alternatives, try them side by side and stacked, and keep
// whichever layout allows the bigger text.
function fitText(panel, layouts, maxSize = 400) {
  const style = getComputedStyle(panel);
  const availW = panel.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const availH = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
  const content = panel.firstElementChild;

  const largestSize = () => {
    let lo = 10, hi = maxSize + 1;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      content.style.fontSize = `${mid}px`;
      // +1px tolerance: sizes are rounded to whole pixels, and content that is
      // exactly as wide as the panel must still count as fitting.
      if (content.scrollWidth <= availW + 1 && content.scrollHeight <= availH + 1) lo = mid;
      else hi = mid;
    }
    return lo;
  };

  let best = { dir: 'row', size: 0 };
  layouts ??= content.childElementCount > 1 ? ['row', 'column'] : ['row'];
  for (const dir of layouts) {
    content.style.flexDirection = dir;
    const size = largestSize();
    if (size > best.size) best = { dir, size };
  }
  content.style.flexDirection = best.dir;
  content.style.fontSize = `${best.size}px`;
  return best.size;
}

/* ---------------- full screen ---------------- */

// Browsers only allow full screen as a direct result of a tap/click, so this
// runs in the click handler of the workout and part cards. It stays on while
// moving between pages (the page never reloads) until the user exits it.
// Not supported on iPhone; there, "Add to Home Screen" hides the browser bars.
function enterFullscreen() {
  const root = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!request) return;
  try {
    const result = request.call(root, { navigationUI: 'hide' });
    result?.catch?.(() => {});
  } catch {
    // Not allowed here – keep going without full screen.
  }
}

/* ---------------- wake lock ---------------- */

let wakeLock = null;
async function keepAwake(on) {
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {
    // Wake lock not available – ignore.
  }
}

/* ---------------- sound ---------------- */

let audio = null;

// Phones only allow sound after a tap, so this is called from the Start button.
function unlockAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ??= new Ctx();
  if (audio.state === 'suspended') audio.resume();
}

function beep(kind) {
  if (!audio) return;
  const tone = (start, duration, freq) => {
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.35, start + 0.01);
    gain.gain.setValueAtTime(0.35, start + duration - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  };
  const t0 = audio.currentTime;
  if (kind === 'end') {
    tone(t0, 0.25, 880);
    tone(t0 + 0.35, 0.25, 880);
    tone(t0 + 0.7, 1.0, 1320);
  } else if (kind === 'rest') {
    tone(t0, 0.5, 440);
  } else {
    tone(t0, 0.5, 880);
  }
}

load();
