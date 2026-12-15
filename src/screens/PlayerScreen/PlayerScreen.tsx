import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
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

  const { num } = styles;
  const hasPhase = info.rest > 0;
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
          ✕
        </button>
      </div>
      <div className={styles.clockPanel} ref={panelRef}>
        <div className={styles.heading}>
          <b>{part.label}</b> · {getPlayerHeading(part, info)}
        </div>
        {hasPhase && <div className={styles.phase}>{view.phaseLabel}</div>}
        <div
          className={joinClassNames(styles.clock, view.isDone && styles.done)}
          ref={clockRef}
        >
          <ClockFace isDone={view.isDone} clockText={view.clockText} />
        </div>
        <div className={styles.round}>
          Round <span className={num}>{view.round}</span> of {info.rounds}
        </div>
        <div className={styles.totalLeft}>
          Total left {view.totalLeftText} / {info.totalText}
        </div>
        <div className={styles.controls}>
          <button className={styles.mainButton} onClick={handleToggle}>
            {view.mainButtonLabel}
          </button>
          <button className={styles.ghostButton} onClick={handleReset}>
            Reset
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
