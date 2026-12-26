import React, { useEffect } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useNavigate } from "react-router";
import { Text } from "@components/Text";
import type { WorkoutClass } from "@/models";
import { joinClassNames } from "@/utils/classNameUtils";
import { formatTime } from "@/utils/timeUtils";
import { useTabataTimer } from "./hooks/useTabataTimer";
import { EXERCISES, ROUNDS, SECOND_MS, TOTAL_MS } from "./utils/tabataUtils";
import styles from "./TabataScreen.module.css";

interface Props {
  workoutClass: WorkoutClass;
}

const WORK_LABEL = "עבודה";
const REST_LABEL = "מנוחה";
const DONE_LABEL = "סיום!";

const TabataScreen: React.FC<Props> = ({ workoutClass }) => {
  const navigate = useNavigate();
  const { state, elapsedMs, isRunning, isStarted, handleToggle, handleReset } =
    useTabataTimer();

  useEffect(() => {
    document.title = `${workoutClass.name} – TABATA`;
  }, [workoutClass.name]);

  useHotkeys("space", handleToggle, { preventDefault: true });
  useHotkeys("r, shift+r", handleReset);

  const handleClose = () => {
    navigate(`/class/${workoutClass.id}`);
  };

  const isWorkShown = state.isWork && !state.isDone;
  const phaseLabel = state.isDone
    ? DONE_LABEL
    : state.isWork
      ? WORK_LABEL
      : REST_LABEL;
  const mainButtonLabel = state.isDone
    ? "Again"
    : isRunning
      ? "Pause"
      : isStarted
        ? "Resume"
        : "Start";

  const isActive = isStarted && !state.isDone;
  const screenClassName = joinClassNames(
    styles.tabata,
    isActive && state.isWork && styles.work,
    isActive && !isRunning && styles.paused,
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
          {formatTime(state.phaseSecondsLeft * SECOND_MS)}
        </Text>
      </div>
      <div className={styles.exercises}>
        {EXERCISES.map((exercise, index) => (
          <div
            key={exercise}
            className={joinClassNames(
              styles.exercise,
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
          Total left {formatTime(TOTAL_MS - elapsedMs)} / {formatTime(TOTAL_MS)}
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
