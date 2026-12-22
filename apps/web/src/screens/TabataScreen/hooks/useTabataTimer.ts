import { useEffect, useRef, useState } from "react";
import { BeepKind } from "@/enum";
import { useKeepAwake } from "@/hooks/useKeepAwake";
import { beep, unlockAudio } from "@/utils/soundUtils";
import {
  COUNTDOWN_SECONDS,
  ROUNDS,
  TOTAL_MS,
  getTabataState,
} from "../utils/tabataUtils";

const TICK_MS = 100;

export const useTabataTimer = () => {
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  // Date.now() at which elapsed time was 0, while running
  const startedAtRef = useRef(0);

  const state = getTabataState(elapsedMs);
  const isStarted = elapsedMs > 0;

  useKeepAwake(isRunning);

  useEffect(() => {
    if (!isRunning) {
      return;
    }
    const interval = window.setInterval(() => {
      const elapsed = Math.min(Date.now() - startedAtRef.current, TOTAL_MS);
      setElapsedMs(elapsed);
      if (elapsed >= TOTAL_MS) {
        setIsRunning(false);
      }
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [isRunning]);

  // Beep on each of the last seconds of every interval; a different tone
  // for work ending and for rest ending (leading into work), and a finish sound.
  const previousRef = useRef(state);
  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = state;
    if (state.isDone) {
      if (!previous.isDone) {
        beep(BeepKind.END);
      }

      return;
    }
    if (!isRunning) {
      return;
    }
    // A long whistle when work starts and when it stops
    if (state.isWork !== previous.isWork) {
      beep(BeepKind.WHISTLE);

      return;
    }
    // No lead-in to work during the last rest: no work follows it
    if (!state.isWork && state.round === ROUNDS) {
      return;
    }
    const isNewSecond =
      state.phaseSecondsLeft !== previous.phaseSecondsLeft ||
      state.isWork !== previous.isWork;
    if (isNewSecond && state.phaseSecondsLeft <= COUNTDOWN_SECONDS) {
      beep(state.isWork ? BeepKind.WORK_ENDING : BeepKind.REST_ENDING);
    }
  }, [state, isRunning]);

  const handleToggle = async () => {
    await unlockAudio();
    // Starting again: the effect above whistles as work starts
    if (state.isDone) {
      startedAtRef.current = Date.now();
      setElapsedMs(0);
      setIsRunning(true);

      return;
    }
    if (isRunning) {
      setIsRunning(false);

      return;
    }
    // Starting work from the top: whistle, as at the start of every round
    if (!isStarted) {
      beep(BeepKind.WHISTLE);
    }
    startedAtRef.current = Date.now() - elapsedMs;
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedMs(0);
  };

  return { state, elapsedMs, isRunning, isStarted, handleToggle, handleReset };
};
