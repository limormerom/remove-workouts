import type { Part, TimedPartInfo } from "@/models";
import type { TimerState, TimerView } from "@/screens/PlayerScreen/types";
import { formatShortTime, formatTime } from "@/utils/timeUtils";

export const getNow = (): number => performance.now();

export const createTimerState = (info: TimedPartInfo): TimerState => ({
  round: 1,
  remaining: info.interval,
  endAt: 0,
  isRunning: false,
  isDone: false,
  isStarted: false,
  hasRestBeeped: false,
});

const getRemaining = (timer: TimerState): number => {
  if (timer.isRunning) {
    return timer.endAt - getNow();
  }

  return timer.remaining;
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

export const getTimerView = (
  timer: TimerState,
  info: TimedPartInfo,
): TimerView => {
  const remaining = getRemaining(timer);
  const isResting = info.rest > 0 && !timer.isDone && remaining <= info.rest;

  return {
    round: timer.round,
    highlightedRound: getHighlightedRound(timer),
    isDone: timer.isDone,
    isRunning: timer.isRunning,
    isResting,
    isPaused: timer.isStarted && !timer.isRunning && !timer.isDone,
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
