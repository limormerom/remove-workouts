import { useEffect, useReducer, useRef } from "react";
import { BEEP_KIND, beep, unlockAudio } from "@/utils/soundUtils";
import { keepAwake } from "@/utils/wakeLockUtils";
import {
  createTimerState,
  getNow,
  getTimerView,
} from "@/screens/PlayerScreen/utils/timerView";

const TICK_MS = 100;
const AUTO_CLOSE_MS = 60 * 1000;

export const useTimer = (info, onClose) => {
  const timerRef = useRef(createTimerState(info));
  const tickerRef = useRef(null);
  const autoCloseRef = useRef(null);
  const [, rerender] = useReducer((count) => count + 1, 0);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (
        document.visibilityState === "visible" &&
        timerRef.current.isRunning
      ) {
        keepAwake(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(tickerRef.current);
      clearTimeout(autoCloseRef.current);
      keepAwake(false);
    };
  }, []);

  const cancelAutoClose = () => {
    clearTimeout(autoCloseRef.current);
    autoCloseRef.current = null;
  };

  const scheduleAutoClose = (endedAt) => {
    cancelAutoClose();
    const delay = Math.max(0, endedAt + AUTO_CLOSE_MS - getNow());
    autoCloseRef.current = setTimeout(onClose, delay);
  };

  const stopTicker = () => {
    clearInterval(tickerRef.current);
    tickerRef.current = null;
  };

  const finish = (timer) => {
    Object.assign(timer, { isRunning: false, isDone: true, remaining: 0 });
    stopTicker();
    keepAwake(false);
    scheduleAutoClose(timer.endAt);
  };

  const getRestBeep = (timer) => {
    const isRestStarting =
      info.rest > 0 &&
      timer.isRunning &&
      !timer.hasRestBeeped &&
      timer.endAt - getNow() <= info.rest;
    if (!isRestStarting) {
      return null;
    }
    timer.hasRestBeeped = true;

    return BEEP_KIND.REST;
  };

  const advanceRounds = (timer, beepKind) => {
    if (!timer.isRunning || getNow() < timer.endAt) {
      return beepKind;
    }
    if (timer.round >= info.rounds) {
      finish(timer);

      return BEEP_KIND.END;
    }
    timer.round += 1;
    timer.endAt += info.interval;
    timer.hasRestBeeped = info.rest > 0 && timer.endAt - getNow() <= info.rest;

    return advanceRounds(timer, BEEP_KIND.ROUND);
  };

  const tick = () => {
    const timer = timerRef.current;
    const beepKind = advanceRounds(timer, getRestBeep(timer));
    if (beepKind) {
      beep(beepKind);
    }
    rerender();
  };

  const startTicker = () => {
    stopTicker();
    tickerRef.current = setInterval(tick, TICK_MS);
  };

  const pause = (timer) => {
    timer.remaining = timer.endAt - getNow();
    timer.isRunning = false;
    stopTicker();
    keepAwake(false);
  };

  const run = (timer) => {
    timer.endAt = getNow() + timer.remaining;
    timer.isRunning = true;
    timer.isStarted = true;
    startTicker();
    keepAwake(true);
  };

  const handleToggle = () => {
    unlockAudio();
    if (timerRef.current.isDone) {
      cancelAutoClose();
      timerRef.current = createTimerState(info);
    }
    const timer = timerRef.current;
    if (timer.isRunning) {
      pause(timer);
    } else {
      run(timer);
    }
    rerender();
  };

  const handleReset = () => {
    stopTicker();
    keepAwake(false);
    cancelAutoClose();
    timerRef.current = createTimerState(info);
    rerender();
  };

  const view = getTimerView(timerRef.current, info);

  return { view, handleToggle, handleReset };
};
