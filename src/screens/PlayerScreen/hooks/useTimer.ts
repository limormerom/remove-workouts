import { useEffect, useReducer, useRef } from "react";
import { BeepKind } from "@/enum";
import type { TimedPartInfo } from "@/models";
import type { TimerState } from "@/screens/PlayerScreen/types";
import {
  createTimerState,
  getNow,
  getTimerView,
} from "@/screens/PlayerScreen/utils/timerView";
import { beep, unlockAudio } from "@/utils/soundUtils";
import { keepAwake } from "@/utils/wakeLockUtils";

const TICK_MS = 100;
const AUTO_CLOSE_MS = 60 * 1000;

export const useTimer = (info: TimedPartInfo, onClose: () => void) => {
  const timerRef = useRef<TimerState>(createTimerState(info));
  const tickerRef = useRef<number | undefined>(undefined);
  const autoCloseRef = useRef<number | undefined>(undefined);
  const [, rerender] = useReducer((count: number) => count + 1, 0);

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
      window.clearInterval(tickerRef.current);
      window.clearTimeout(autoCloseRef.current);
      keepAwake(false);
    };
  }, []);

  const cancelAutoClose = () => {
    window.clearTimeout(autoCloseRef.current);
    autoCloseRef.current = undefined;
  };

  const scheduleAutoClose = (endedAt: number) => {
    cancelAutoClose();
    const delay = Math.max(0, endedAt + AUTO_CLOSE_MS - getNow());
    autoCloseRef.current = window.setTimeout(onClose, delay);
  };

  const stopTicker = () => {
    window.clearInterval(tickerRef.current);
    tickerRef.current = undefined;
  };

  const finish = (timer: TimerState) => {
    Object.assign(timer, { isRunning: false, isDone: true, remaining: 0 });
    stopTicker();
    keepAwake(false);
    scheduleAutoClose(timer.endAt);
  };

  const getRestBeep = (timer: TimerState): BeepKind | null => {
    const isRestStarting =
      info.rest > 0 &&
      timer.isRunning &&
      !timer.hasRestBeeped &&
      timer.endAt - getNow() <= info.rest;
    if (!isRestStarting) {
      return null;
    }
    timer.hasRestBeeped = true;

    return BeepKind.REST;
  };

  const advanceRounds = (
    timer: TimerState,
    beepKind: BeepKind | null,
  ): BeepKind | null => {
    if (!timer.isRunning || getNow() < timer.endAt) {
      return beepKind;
    }
    if (timer.round >= info.rounds) {
      finish(timer);

      return BeepKind.END;
    }
    timer.round += 1;
    timer.endAt += info.interval;
    timer.hasRestBeeped = info.rest > 0 && timer.endAt - getNow() <= info.rest;

    return advanceRounds(timer, BeepKind.ROUND);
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
    tickerRef.current = window.setInterval(tick, TICK_MS);
  };

  const pause = (timer: TimerState) => {
    timer.remaining = timer.endAt - getNow();
    timer.isRunning = false;
    stopTicker();
    keepAwake(false);
  };

  const run = (timer: TimerState) => {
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
