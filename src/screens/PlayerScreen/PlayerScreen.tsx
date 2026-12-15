import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Text, type TextColor } from "@components/Text";
import type { Part, TimedPartInfo, WorkoutClass } from "@/models";
import { joinClassNames } from "@/utils/classNameUtils";
import ClockFace from "./components/ClockFace";
import ExerciseBoxes from "./components/ExerciseBoxes";
import { useFitPlayer } from "./hooks/useFitPlayer";
import { usePlayerKeys } from "./hooks/usePlayerKeys";
import { useTimer } from "./hooks/useTimer";
import { getPlayerHeading } from "./utils/timerView";
import styles from "./PlayerScreen.module.css";

interface Props {
  workoutClass: WorkoutClass;
  classIndex: number;
  part: Part;
  info: TimedPartInfo;
}

const PlayerScreen: React.FC<Props> = ({
  workoutClass,
  classIndex,
  part,
  info,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLDivElement>(null);
  const exercisesRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();

  const handleClose = () => {
    navigate(`/class/${classIndex}`);
  };

  const { view, handleToggle, handleReset } = useTimer(info, handleClose);

  usePlayerKeys(handleToggle, handleReset);
  useFitPlayer({ panelRef, clockRef, exercisesRef }, info);

  useEffect(() => {
    document.title = `${workoutClass.name} – ${part.label}`;
  }, [workoutClass, part]);

  const hasPhase = info.rest > 0;
  const clockColor: TextColor = view.isDone
    ? "gold"
    : view.isResting
      ? "faint"
      : "text";
  const playerClassName = joinClassNames(
    styles.player,
    view.isResting && styles.resting,
    view.isPaused && styles.paused,
    view.isRunning && styles.running,
  );

  return (
    <section className={playerClassName} dir="ltr">
      <div className={styles.topButtons}>
        <button
          className={styles.iconButton}
          title="Close"
          aria-label="Close"
          onClick={handleClose}
        >
          <Text>✕</Text>
        </button>
      </div>
      <div className={styles.clockPanel} ref={panelRef}>
        <div className={styles.heading}>
          <Text color="muted" isBold>
            <Text color="gold">{part.label}</Text> ·{" "}
            {getPlayerHeading(part, info)}
          </Text>
        </div>
        {hasPhase && (
          <div className={styles.phase}>
            <Text color={view.isResting ? "faint" : "gold"}>
              {view.phaseLabel}
            </Text>
          </div>
        )}
        <div className={styles.clock} ref={clockRef}>
          <Text color={clockColor}>
            <ClockFace isDone={view.isDone} clockText={view.clockText} />
          </Text>
        </div>
        <div className={styles.round}>
          <Text>
            Round <Text color="gold">{view.round}</Text> of {info.rounds}
          </Text>
        </div>
        <div className={styles.totalLeft}>
          <Text color="faint">
            Total left {view.totalLeftText} / {info.totalText}
          </Text>
        </div>
        <div className={styles.controls}>
          {/* The buttons set the text color (gold on hover) */}
          <button className={styles.mainButton} onClick={handleToggle}>
            <Text>{view.mainButtonLabel}</Text>
          </button>
          <button className={styles.ghostButton} onClick={handleReset}>
            <Text>Reset</Text>
          </button>
        </div>
      </div>
      <div className={styles.exercisePanel} ref={exercisesRef}>
        <ExerciseBoxes
          options={info.options}
          shared={info.shared}
          titles={info.titles}
          round={view.highlightedRound}
        />
      </div>
    </section>
  );
};

export default PlayerScreen;
