// Browser features: full screen, wake lock, beeps, and text fitting.

/* ---------------- full screen ---------------- */

// Browsers only allow full screen as a direct result of a tap/click, so this
// runs in the click handler of the class and part cards. It stays on while
// moving between pages (the page never reloads) until the user exits it.
// Not supported on iPhone; there, "Add to Home Screen" hides the browser bars.
export function enterFullscreen() {
  const root = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  const request = root.requestFullscreen || root.webkitRequestFullscreen;
  if (!request) return;
  try {
    request.call(root, { navigationUI: 'hide' })?.catch?.(() => {});
  } catch {
    // Not allowed here – keep going without full screen.
  }
}

/* ---------------- wake lock ---------------- */

// `wanted` is what the page asks for now. The request is async, so a pause or
// leaving the page can happen before it resolves; the lock is then released
// right away instead of keeping the screen on.
let wakeLock = null;
let wanted = false;
export async function keepAwake(on) {
  wanted = on;
  try {
    if (on && !wakeLock && 'wakeLock' in navigator) {
      const lock = await navigator.wakeLock.request('screen');
      if (!wanted || wakeLock) { await lock.release(); return; }
      wakeLock = lock;
      lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; });
    } else if (!on && wakeLock) {
      const lock = wakeLock;
      wakeLock = null;
      await lock.release();
    }
  } catch {
    // Wake lock not available – ignore.
  }
}

/* ---------------- sound ---------------- */

let audio = null;

// Phones only allow sound after a tap, so this is called from the Start button.
export function unlockAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audio ??= new Ctx();
  if (audio.state === 'suspended') audio.resume();
}

export function beep(kind) {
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

/* ---------------- text fitting ---------------- */
// These set inline font-size / flex-direction directly on DOM nodes that React
// renders but never styles itself, so React and these helpers don't conflict.

// Make the countdown as large as its panel allows, leaving room for the other
// lines (heading, round, total, buttons). Measured on a hidden copy showing the
// longest time it will show, so the size doesn't jump while counting down.
export function fitClock(panel, clock, sample) {
  const probe = clock.cloneNode(false);
  probe.textContent = sample;
  Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', fontSize: '' });
  panel.append(probe);

  const style = getComputedStyle(panel);
  const others = [...panel.children].filter((x) => x !== clock && x !== probe);
  const othersH = others.reduce((h, x) => h + x.offsetHeight, 0);
  const gaps = (parseFloat(style.rowGap) || 0) * others.length;
  const stacked = window.matchMedia('(orientation: portrait)').matches;
  const availW = panel.clientWidth;
  const availH = stacked ? window.innerHeight * 0.3 : panel.clientHeight - othersH - gaps;
  let lo = 10, hi = 1000;
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    probe.style.fontSize = `${mid}px`;
    if (probe.scrollWidth <= availW && probe.offsetHeight <= availH) lo = mid;
    else hi = mid;
  }
  probe.remove();
  clock.style.fontSize = `${lo}px`;
}

// Find the largest font size at which the panel's content still fits.
// When several layouts are given, try each and keep the one allowing bigger text.
export function fitText(panel, layouts, maxSize = 400) {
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
