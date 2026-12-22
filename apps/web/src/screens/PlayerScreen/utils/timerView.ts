import type { Part, TimedPartInfo } from "@/models";
import type { TimerState, TimerView } from "@/screens/PlayerScreen/types";
import { formatShortTime, formatTime } from "@/utils/timeUtils";
import { getSetHint, getSetLabel } from "./setLabel";

// Whole length of the part, rests included.
export const getTotalTime = (info: TimedPartInfo): number => info.duration;

// One round and the rest after it.
const getCycle = (info: TimedPartInfo): number => info.interval + info.rest;

export const getTimerState = (
  totalRemaining: number,
  isRunning: boolean,
  isStarted: boolean,
  info: TimedPartInfo,
): TimerState => {
  const elapsed = getTotalTime(info) - totalRemaining;
  const cycle = getCycle(info);
  const roundIndex = Math.min(info.rounds - 1, Math.floor(elapsed / cycle));
  const inCycle = elapsed - roundIndex * cycle;
  // After the round's work comes its rest.
  const isResting = info.rest > 0 && inCycle >= info.interval;

  return {
    round: roundIndex + 1,
    isResting,
    remaining: (isResting ? cycle : info.interval) - inCycle,
    isRunning,
    isDone: isStarted && totalRemaining <= 0,
    isStarted,
  };
};

const getMainButtonLabel = (timer: TimerState): string => {
  if (timer.isDone) {
    return "Start again";
  }
  if (timer.isRunning) {
    return "Pause";
  }
  if (timer.isStarted) {
    return "Resume";
  }

  return "Start";
};

const getPhaseLabel = (timer: TimerState, isResting: boolean): string => {
  if (timer.isDone) {
    return "";
  }
  if (isResting) {
    return "Rest";
  }

  return "Work";
};

const getTotalLeft = (timer: TimerState, totalRemaining: number): number => {
  if (timer.isDone) {
    return 0;
  }

  return totalRemaining;
};

const getHighlightedRound = (timer: TimerState): number => {
  if (timer.isDone) {
    return 0;
  }

  return timer.round;
};

// Total time left at the start of the round after this one.
export const getNextRoundTotal = (
  timer: TimerState,
  info: TimedPartInfo,
): number => getTotalTime(info) - timer.round * getCycle(info);

export const getTimerView = (
  timer: TimerState,
  totalRemaining: number,
  info: TimedPartInfo,
): TimerView => {
  const isResting = timer.isResting && !timer.isDone;

  return {
    round: timer.round,
    highlightedRound: getHighlightedRound(timer),
    isDone: timer.isDone,
    isRunning: timer.isRunning,
    isResting,
    isPaused: timer.isStarted && !timer.isRunning && !timer.isDone,
    isLastRound: timer.round === info.rounds,
    canSkip: !timer.isDone && timer.round < info.rounds,
    setLabel: timer.isDone ? "סיום" : getSetLabel(timer.round, info.rounds),
    setHint: timer.isDone ? "" : getSetHint(timer.round, info.rounds),
    // While resting, the clock counts down the rest.
    clockText: formatTime(timer.remaining),
    phaseLabel: getPhaseLabel(timer, isResting),
    totalLeftText: formatTime(getTotalLeft(timer, totalRemaining)),
    mainButtonLabel: getMainButtonLabel(timer),
  };
};

const getTimingText = (part: Part, info: TimedPartInfo): string => {
  if (!part.interval) {
    return `Total ${info.totalText}`;
  }
  const every = `Every ${info.intervalText}`;
  if (info.rest > 0) {
    return `${every} · Rest ${formatShortTime(info.rest)}`;
  }

  return every;
};

export const getPlayerHeading = (part: Part, info: TimedPartInfo): string => {
  const timingText = getTimingText(part, info);
  if (!part.title) {
    return timingText;
  }

  return `${part.title} · ${timingText}`;
};
