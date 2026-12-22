import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useTimer as useCountdown } from "react-timer-hook";
import { BeepKind } from "@/enum";
import { useKeepAwake } from "@/hooks/useKeepAwake";
import type { TimedPartInfo } from "@/models";
import {
  getNextRoundTotal,
  getTimerState,
  getTimerView,
  getTotalTime,
} from "@/screens/PlayerScreen/utils/timerView";
import { beep, unlockAudio } from "@/utils/soundUtils";

const TICK_MS = 100;
const AUTO_CLOSE_MS = 60 * 1000;

const getExpiry = (ms: number): Date => new Date(Date.now() + ms);

export const useTimer = (info: TimedPartInfo, onClose: () => void) => {
  const [isStarted, setIsStarted] = useState(false);
  const countdown = useCountdown({
    expiryTimestamp: getExpiry(getTotalTime(info)),
    autoStart: false,
    interval: TICK_MS,
    onExpire: () => beep(BeepKind.END),
  });

  const timer = getTimerState(
    countdown.totalMilliseconds,
    countdown.isRunning,
    isStarted,
    info,
  );
  const view = getTimerView(timer, countdown.totalMilliseconds, info);

  useKeepAwake(view.isRunning);

  const previousRef = useRef(view);
  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = view;
    if (!view.isRunning) {
      return;
    }
    if (view.round > previous.round) {
      beep(BeepKind.ROUND);

      return;
    }
    if (
      view.round === previous.round &&
      view.isResting &&
      !previous.isResting
    ) {
      beep(BeepKind.REST);
    }
  }, [view]);

  const handleAutoClose = useEffectEvent(onClose);
  useEffect(() => {
    if (!view.isDone) {
      return;
    }
    const timeout = window.setTimeout(handleAutoClose, AUTO_CLOSE_MS);

    return () => window.clearTimeout(timeout);
  }, [view.isDone]);

  const handleToggle = () => {
    unlockAudio();
    if (view.isDone) {
      countdown.restart(getExpiry(getTotalTime(info)));

      return;
    }
    if (view.isRunning) {
      countdown.pause();

      return;
    }
    setIsStarted(true);
    countdown.resume();
  };

  const handleReset = () => {
    setIsStarted(false);
    countdown.restart(getExpiry(getTotalTime(info)), false);
  };

  // Jumps to the start of the next set, keeping the timer running or paused.
  const handleSkip = () => {
    if (!view.canSkip) {
      return;
    }
    unlockAudio();
    setIsStarted(true);
    countdown.restart(
      getExpiry(getNextRoundTotal(timer, info)),
      countdown.isRunning,
    );
  };

  return { view, handleToggle, handleReset, handleSkip };
};
