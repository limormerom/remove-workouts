import { useEffect, useMemo, useRef, useState } from "react";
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
  const startedAtRef = useRef(0);

  const state = useMemo(() => getTabataState(elapsedMs), [elapsedMs]);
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
    if (state.isWork !== previous.isWork) {
      beep(BeepKind.WHISTLE);

      return;
    }
    if (!state.isWork && state.round === ROUNDS) {
      return;
    }
    if (
      state.phaseSecondsLeft !== previous.phaseSecondsLeft &&
      state.phaseSecondsLeft <= COUNTDOWN_SECONDS
    ) {
      beep(state.isWork ? BeepKind.WORK_ENDING : BeepKind.REST_ENDING);
    }
  }, [state, isRunning]);

  const handleToggle = async () => {
    await unlockAudio();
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
