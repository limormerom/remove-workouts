import { useEffect, useReducer, useRef } from 'react';
import { ExerciseBoxes } from '../components/common.jsx';
import { formatTime, shortTime } from '../lib/workouts.js';
import { beep, fitClock, fitText, keepAwake, unlockAudio } from '../lib/device.js';

// After the part ends, go back to the class page after this long,
// unless it was started again or reset in the meantime.
const AUTO_CLOSE_MS = 1 * 60 * 1000;

const now = () => performance.now();

const freshState = (info) => ({
  round: 1, remaining: info.interval, endAt: 0,
  running: false, done: false, started: false, inRest: false,
});

export default function Player({ cls, classIndex, part, info }) {
  // The timer lives in a ref (it changes 10×/second and is read by intervals
  // and listeners); `rerender` asks React to redraw from it.
  const t = useRef(freshState(info));
  const [, rerender] = useReducer((x) => x + 1, 0);
  const ticker = useRef(null);
  const autoClose = useRef(null);
  const panelRef = useRef(null);
  const clockRef = useRef(null);
  const exercisesRef = useRef(null);

  /* ---------- timer actions ---------- */

  const close = () => { location.hash = `#/class/${classIndex}`; };

  const cancelAutoClose = () => { clearTimeout(autoClose.current); autoClose.current = null; };
  const scheduleAutoClose = (endedAt) => {
    cancelAutoClose();
    autoClose.current = setTimeout(close, Math.max(0, endedAt + AUTO_CLOSE_MS - now()));
  };

  const stopTicker = () => { clearInterval(ticker.current); ticker.current = null; };
  const startTicker = () => { stopTicker(); ticker.current = setInterval(tick, 100); };

  // The clock is based on a fixed end time, not on counting ticks, so it
  // never drifts, even if the browser slows timers down in the background.
  function tick() {
    const s = t.current;
    let beepKind = null;
    // Low beep when the rest phase of the interval begins.
    if (info.rest && s.running && !s.inRest && s.endAt - now() <= info.rest) {
      s.inRest = true;
      beepKind = 'rest';
    }
    while (s.running && now() >= s.endAt) {
      if (s.round < info.rounds) {
        s.round += 1;
        s.endAt += info.interval;
        s.inRest = info.rest > 0 && s.endAt - now() <= info.rest;
        beepKind = 'round';
      } else {
        Object.assign(s, { running: false, done: true, remaining: 0 });
        beepKind = 'end';
        stopTicker();
        keepAwake(false);
        scheduleAutoClose(s.endAt);
      }
    }
    if (beepKind) beep(beepKind);
    rerender();
  }

  function toggle() {
    unlockAudio();
    if (t.current.done) { cancelAutoClose(); t.current = freshState(info); }
    const s = t.current;
    if (s.running) {
      s.remaining = s.endAt - now();
      s.running = false;
      stopTicker();
      keepAwake(false);
    } else {
      s.endAt = now() + s.remaining;
      s.running = true;
      s.started = true;
      startTicker();
      keepAwake(true);
    }
    rerender();
  }

  function reset() {
    stopTicker();
    keepAwake(false);
    cancelAutoClose();
    t.current = freshState(info);
    rerender();
  }

  // Listeners added once call the latest versions of the actions.
  const actions = useRef({});
  actions.current = { toggle, reset };

  /* ---------- effects ---------- */

  useEffect(() => { document.title = `${cls.name} – ${part.label}`; }, [cls, part]);

  // Keyboard (Space = start/pause, R = reset), wake lock on return, and
  // stopping everything when leaving the page.
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space') { e.preventDefault(); actions.current.toggle(); }
      else if (e.key === 'r' || e.key === 'R') actions.current.reset();
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible' && t.current.running) keepAwake(true);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(ticker.current);
      clearTimeout(autoClose.current);
      keepAwake(false);
    };
  }, []);

  // Size the clock and the exercise boxes to fill the screen.
  useEffect(() => {
    const fit = () => {
      // Exercise boxes: as large as fits, but never above 60px.
      fitText(exercisesRef.current, ['column'], 60);
      fitClock(panelRef.current, clockRef.current, formatTime(info.interval));
    };
    let alive = true;
    window.addEventListener('resize', fit);
    const raf = requestAnimationFrame(fit);
    document.fonts?.ready.then(() => alive && fit()); // re-fit once the web fonts have loaded
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', fit);
    };
  }, [info]);

  /* ---------- what to show ---------- */

  const s = t.current;
  const rem = s.running ? s.endAt - now() : s.remaining;
  const resting = info.rest > 0 && !s.done && rem <= info.rest;
  // In a work/rest part the clock counts down the current phase only.
  const shown = info.rest && !resting ? rem - info.rest : rem;
  const left = s.done ? 0 : (info.rounds - s.round) * info.interval + rem;
  const titlePrefix = part.title ? `${part.title} · ` : '';
  const heading = info.rest
    ? `${titlePrefix}${shortTime(info.work)} / ${shortTime(info.rest)}`
    : `${titlePrefix}${part.interval ? `Every ${info.intervalText}` : `Total ${info.totalText}`}`;
  const playerClass = ['player',
    resting && 'resting',
    s.started && !s.running && !s.done && 'paused',
    s.running && 'running'].filter(Boolean).join(' ');

  return (
    <section className={playerClass}>
      <div className="top-buttons">
        <button className="icon-btn" title="Close" aria-label="Close" onClick={close}>✕</button>
      </div>
      <div className="clock-panel" ref={panelRef}>
        <div className="heading"><b>{part.label}</b> · {heading}</div>
        {info.rest > 0 && <div className="phase">{s.done ? '' : resting ? 'Rest' : 'Work'}</div>}
        <div className={`clock${s.done ? ' done' : ''}`} ref={clockRef}>
          {s.done ? <span className="done-text">Done!</span> : formatTime(shown)}
        </div>
        <div className="round">Round <span className="n">{s.round}</span> of {info.rounds}</div>
        <div className="total-left">Total left {formatTime(left)} / {info.totalText}</div>
        <div className="controls">
          <button className="btn-main" onClick={toggle}>
            {s.done ? 'Start again' : s.running ? 'Pause' : s.started ? 'Resume' : 'Start'}
          </button>
          <button className="btn-ghost" onClick={reset}>Reset</button>
        </div>
      </div>
      <div className="exercise-panel" ref={exercisesRef}>
        {/* Highlight this round's number in schemes like 6/5/5/4/3 */}
        <ExerciseBoxes options={info.options} round={s.done ? 0 : s.round} />
      </div>
    </section>
  );
}
