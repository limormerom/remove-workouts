import { useEffect, useRef } from "react";
import { joinClassNames } from "@/utils/classNameUtils";
import ClockFace from "./components/ClockFace";
import ExerciseBoxes from "./components/ExerciseBoxes";
import { useFitPlayer } from "./hooks/useFitPlayer";
import { usePlayerKeys } from "./hooks/usePlayerKeys";
import { useTimer } from "./hooks/useTimer";
import { getPlayerHeading } from "./utils/timerView";

const PlayerScreen = ({ workoutClass, classIndex, part, info }) => {
  const panelRef = useRef(null);
  const clockRef = useRef(null);
  const exercisesRef = useRef(null);

  const handleClose = () => {
    window.location.hash = `#/class/${classIndex}`;
  };

  const { view, handleToggle, handleReset } = useTimer(info, handleClose);

  usePlayerKeys(handleToggle, handleReset);
  useFitPlayer({ panelRef, clockRef, exercisesRef }, info);

  useEffect(() => {
    document.title = `${workoutClass.name} – ${part.label}`;
  }, [workoutClass, part]);

  const hasPhase = info.rest > 0;
  const playerClassName = joinClassNames(
    "player",
    view.isResting && "resting",
    view.isPaused && "paused",
    view.isRunning && "running",
  );

  return (
    <section className={playerClassName}>
      <div className="top-buttons">
        <button
          className="icon-btn"
          title="Close"
          aria-label="Close"
          onClick={handleClose}
        >
          ✕
        </button>
      </div>
      <div className="clock-panel" ref={panelRef}>
        <div className="heading">
          <b>{part.label}</b> · {getPlayerHeading(part, info)}
        </div>
        {hasPhase && <div className="phase">{view.phaseLabel}</div>}
        <div
          className={joinClassNames("clock", view.isDone && "done")}
          ref={clockRef}
        >
          <ClockFace isDone={view.isDone} clockText={view.clockText} />
        </div>
        <div className="round">
          Round <span className="n">{view.round}</span> of {info.rounds}
        </div>
        <div className="total-left">
          Total left {view.totalLeftText} / {info.totalText}
        </div>
        <div className="controls">
          <button className="btn-main" onClick={handleToggle}>
            {view.mainButtonLabel}
          </button>
          <button className="btn-ghost" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>
      <div className="exercise-panel" ref={exercisesRef}>
        <ExerciseBoxes options={info.options} round={view.highlightedRound} />
      </div>
    </section>
  );
};

export default PlayerScreen;
