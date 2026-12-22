import React, { useEffect } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useNavigate } from "react-router";
import { Text } from "@components/Text";
import type { WorkoutClass } from "@/models";
import { joinClassNames } from "@/utils/classNameUtils";
import { useTabataTimer } from "./hooks/useTabataTimer";
import {
  EXERCISES,
  ROUNDS,
  TOTAL_MS,
  WORK_SECONDS,
  formatSeconds,
} from "./utils/tabataUtils";
import styles from "./TabataScreen.module.css";

interface Props {
  workoutClass: WorkoutClass;
  classId: string;
}

const WORK_LABEL = "עבודה";
const REST_LABEL = "מנוחה";
const DONE_LABEL = "סיום!";

const TabataScreen: React.FC<Props> = ({ workoutClass, classId }) => {
  const navigate = useNavigate();
  const { state, elapsedMs, isRunning, isStarted, handleToggle, handleReset } =
    useTabataTimer();

  useEffect(() => {
    document.title = `${workoutClass.name} – TABATA`;
  }, [workoutClass]);

  useHotkeys("space", handleToggle, { preventDefault: true });
  useHotkeys("r, shift+r", handleReset);

  const handleClose = () => {
    navigate(`/class/${classId}`);
  };

  const isWorkShown = state.isWork && !state.isDone;
  const phaseLabel = state.isDone
    ? DONE_LABEL
    : state.isWork
      ? WORK_LABEL
      : REST_LABEL;
  const clockSeconds = isStarted ? state.phaseSecondsLeft : WORK_SECONDS;
  const totalLeftSeconds = Math.ceil((TOTAL_MS - elapsedMs) / 1000);
  const mainButtonLabel = state.isDone
    ? "Again"
    : isRunning
      ? "Pause"
      : isStarted
        ? "Resume"
        : "Start";

  const screenClassName = joinClassNames(
    styles.tabata,
    isStarted && !state.isDone && (state.isWork ? styles.work : styles.rest),
    isStarted && !isRunning && !state.isDone && styles.paused,
  );

  return (
    <section className={screenClassName}>
      <button
        className={styles.closeButton}
        title="Close"
        aria-label="Close"
        onClick={handleClose}
      >
        <Text>✕</Text>
      </button>
      <div className={styles.heading} dir="ltr">
        <Text color="muted" isBold>
          <Text color="gold">TABATA</Text> · Round {state.round} of {ROUNDS}
        </Text>
      </div>
      <div className={styles.phase}>
        <Text color={isWorkShown || state.isDone ? "gold" : "faint"}>
          {phaseLabel}
        </Text>
      </div>
      <div className={styles.clock} dir="ltr">
        <Text color={state.isDone ? "gold" : isWorkShown ? "text" : "faint"}>
          {formatSeconds(clockSeconds)}
        </Text>
      </div>
      <div className={styles.exercises}>
        {EXERCISES.map((exercise, index) => (
          <div
            key={exercise}
            className={joinClassNames(
              styles.exercise,
              // Only while working: nothing is marked during rest
              isWorkShown &&
                index === state.exerciseIndex &&
                styles.currentExercise,
            )}
          >
            <Text isBold>{exercise}</Text>
          </div>
        ))}
      </div>
      <div className={styles.totalLeft} dir="ltr">
        <Text color="faint">
          Total left {formatSeconds(totalLeftSeconds)} /{" "}
          {formatSeconds(TOTAL_MS / 1000)}
        </Text>
      </div>
      <div className={styles.controls} dir="ltr">
        <button className={styles.mainButton} onClick={handleToggle}>
          <Text>{mainButtonLabel}</Text>
        </button>
        <button className={styles.ghostButton} onClick={handleReset}>
          <Text>Reset</Text>
        </button>
      </div>
    </section>
  );
};

export default TabataScreen;
