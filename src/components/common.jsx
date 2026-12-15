import { Fragment } from 'react';
import { formatDate, formatHour, isRepScheme, shortTime, splitScheme } from '../lib/workouts.js';

export function BrandHeader() {
  return (
    <header className="brand">
      <a href="#/"><img className="logo" src="logo-light.webp" alt="RE MOVE" /></a>
      <div className="tagline" lang="he" dir="rtl">כוח · סיבולת · שיקום</div>
    </header>
  );
}

// "Re-Strength · Coach"
export function ClassName({ cls }) {
  return (
    <>
      {cls.name}
      {cls.coach && <><span className="sep"> · </span><bdi className="coach">{cls.coach}</bdi></>}
    </>
  );
}

// Date & time line for a class; empty values are skipped.
export function When({ cls }) {
  const bits = [formatDate(cls.date), formatHour(cls)].filter(Boolean);
  if (!bits.length) return null;
  return (
    <div className="when">
      {bits.map((b, i) => (
        <Fragment key={i}>{i > 0 && <span className="sep">·</span>}{b}</Fragment>
      ))}
    </div>
  );
}

// Line under a part label, e.g. "Every 2:30 · 5 rounds · Total 12:30"
export function PartMeta({ part, info }) {
  const title = part.title && <><span className="part-title">{part.title}</span>{' · '}</>;
  if (info.untimed) {
    return <span className="part-meta">{part.title && <span className="part-title">{part.title}</span>}</span>;
  }
  // Only a total given: a single countdown.
  if (!part.interval) {
    return <span className="part-meta">{title}Total <span className="num">{info.totalText}</span></span>;
  }
  const timing = info.rest
    ? <><span className="num">{shortTime(info.work)}</span> work / <span className="num">{shortTime(info.rest)}</span> rest</>
    : <>Every <span className="num">{info.intervalText}</span></>;
  return (
    <span className="part-meta">
      {title}{timing} · <span className="num">{info.rounds}</span> rounds · Total <span className="num">{info.totalText}</span>
    </span>
  );
}

// Plain exercise lists, with "OR" between the alternatives.
export function Options({ options }) {
  return (
    <div className="options">
      {options.map((list, i) => (
        <Fragment key={i}>
          {i > 0 && <div className="or">OR</div>}
          <ul>{list.map((ex, j) => <li key={j}>{ex}</li>)}</ul>
        </Fragment>
      ))}
    </div>
  );
}

// Text with its round scheme split into one span per round, so the player can
// highlight the current round's number (round is 1-based; 0 = none).
function SchemeText({ line, round }) {
  const { text, steps } = splitScheme(line);
  if (!steps) return line;
  const current = round > 0 ? Math.min(round, steps.length) - 1 : -1;
  return (
    <>
      {text}
      <span className={`rep-steps${current >= 0 ? ' has-current' : ''}`}>
        {steps.map((n, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="rep-sep">/</span>}
            <span className={`rep-step${i === current ? ' current' : ''}`}>{n}</span>
          </Fragment>
        ))}
      </span>
    </>
  );
}

// Player view: one box per exercise; rep-scheme lines stay in the box of the
// exercise above them. With OR, a yellow "OR" separates the alternatives.
export function ExerciseBoxes({ options, round }) {
  return (
    <div className="ex-boxes">
      {options.map((list, i) => {
        // Group lines into boxes: [exercise, ...rep scheme lines]
        const boxes = [];
        for (const line of list) {
          const last = boxes[boxes.length - 1];
          if (last && isRepScheme(line)) last.push(line);
          else boxes.push([line]);
        }
        return (
          <Fragment key={i}>
            {i > 0 && <div className="ex-or">OR</div>}
            <div className="ex-group">
              {boxes.map(([first, ...reps], j) => (
                <div className="ex-box" key={j}>
                  <span><SchemeText line={first} round={round} /></span>
                  {reps.map((r, k) => <span className="reps" key={k}><SchemeText line={r} round={round} /></span>)}
                </div>
              ))}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
