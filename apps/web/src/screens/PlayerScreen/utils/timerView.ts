import type { Part, TimedPartInfo } from "@/models";
import type { TimerState, TimerView } from "@/screens/PlayerScreen/types";
import { formatShortTime, formatTime } from "@/utils/timeUtils";
import { getSetHint, getSetLabel } from "./setLabel";

export const getTotalTime = (info: TimedPartInfo): number =>
  info.rounds * info.interval;

export const getTimerState = (
  totalRemaining: number,
  isRunning: boolean,
  isStarted: boolean,
  info: TimedPartInfo,
): TimerState => {
  const elapsed = getTotalTime(info) - totalRemaining;
  const round = Math.min(info.rounds, Math.floor(elapsed / info.interval) + 1);

  return {
    round,
    remaining: totalRemaining - (info.rounds - round) * info.interval,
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

const getPhaseTime = (
  remaining: number,
  isResting: boolean,
  info: TimedPartInfo,
): number => {
  if (info.rest > 0 && !isResting) {
    return remaining - info.rest;
  }

  return remaining;
};

const getTotalLeft = (
  timer: TimerState,
  remaining: number,
  info: TimedPartInfo,
): number => {
  if (timer.isDone) {
    return 0;
  }

  return (info.rounds - timer.round) * info.interval + remaining;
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
): number => (info.rounds - timer.round) * info.interval;

export const getTimerView = (
  timer: TimerState,
  info: TimedPartInfo,
): TimerView => {
  const { remaining } = timer;
  const isResting = info.rest > 0 && !timer.isDone && remaining <= info.rest;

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
    clockText: formatTime(getPhaseTime(remaining, isResting, info)),
    phaseLabel: getPhaseLabel(timer, isResting),
    totalLeftText: formatTime(getTotalLeft(timer, remaining, info)),
    mainButtonLabel: getMainButtonLabel(timer),
  };
};

const getTimingText = (part: Part, info: TimedPartInfo): string => {
  if (info.rest > 0) {
    return `${formatShortTime(info.work)} / ${formatShortTime(info.rest)}`;
  }
  if (part.interval) {
    return `Every ${info.intervalText}`;
  }

  return `Total ${info.totalText}`;
};

export const getPlayerHeading = (part: Part, info: TimedPartInfo): string => {
  const timingText = getTimingText(part, info);
  if (!part.title) {
    return timingText;
  }

  return `${part.title} · ${timingText}`;
};
