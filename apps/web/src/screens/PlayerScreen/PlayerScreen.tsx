import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Text, type TextColor } from "@components/Text";
import { PartType } from "@/enum";
import type { Part, TimedPartInfo, WorkoutClass } from "@/models";
import { joinClassNames } from "@/utils/classNameUtils";
import { getDefaultOptionTitles } from "@/utils/exerciseUtils";
import { getPartBadge, getShownType } from "@/utils/workoutUtils";
import ClockFace from "./components/ClockFace";
import ExerciseBoxes from "./components/ExerciseBoxes";
import NextPartPreview from "./components/NextPartPreview";
import { useFitPlayer } from "./hooks/useFitPlayer";
import { usePlayerKeys } from "./hooks/usePlayerKeys";
import { useTimer } from "./hooks/useTimer";
import { getPlayerHeading } from "./utils/timerView";
import styles from "./PlayerScreen.module.css";

interface Props {
  workoutClass: WorkoutClass;
  part: Part;
  info: TimedPartInfo;
  nextPart?: Part;
  nextPartPath?: string;
}

const PlayerScreen: React.FC<Props> = ({
  workoutClass,
  part,
  info,
  nextPart,
  nextPartPath,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLDivElement>(null);
  const exercisesRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();

  const handleClose = () => {
    navigate(`/class/${workoutClass.id}`);
  };

  const { view, handleToggle, handleReset, handleSkip } = useTimer(
    info,
    handleClose,
  );
  const isPreviewShown = Boolean(nextPart) && view.isLastRound;
  const isExerciseHighlighted =
    info.type === PartType.EMOM || info.type === PartType.SWAP;
  const isSetCounted = !getShownType(part);

  const isNextPartShown = view.isDone && Boolean(nextPartPath);
  const handleNextPart = () => {
    if (nextPartPath) {
      navigate(nextPartPath);
    }
  };

  usePlayerKeys(
    isNextPartShown ? handleNextPart : handleToggle,
    handleReset,
    handleSkip,
  );
  useFitPlayer(
    { panelRef, headingRef, clockRef, exercisesRef },
    info,
    isPreviewShown,
  );

  useEffect(() => {
    document.title = `${workoutClass.name} – ${part.label}`;
  }, [workoutClass.name, part.label]);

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
        <div className={styles.heading} ref={headingRef}>
          <Text color="muted" isBold>
            <Text color="gold">{getPartBadge(part)}</Text> ·{" "}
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
        {(isSetCounted || view.isDone) && (
          <div className={styles.setLabel} dir="rtl">
            <Text color="gold">{view.setLabel}</Text>
          </div>
        )}
        {isSetCounted && (
          <div className={styles.setHint} dir="rtl">
            <Text color="muted">{view.setHint || "\u00a0"}</Text>
          </div>
        )}
        <div className={styles.round}>
          <Text color="faint">
            Round {view.round} of {info.rounds}
          </Text>
        </div>
        <div className={styles.totalLeft}>
          <Text color="faint">
            Total left {view.totalLeftText} / {info.durationText}
          </Text>
        </div>
        <div className={styles.controls}>
          {isNextPartShown ? (
            <button
              className={styles.mainButton}
              onClick={handleNextPart}
              dir="rtl"
            >
              <Text>מעבר לסט הבא ›</Text>
            </button>
          ) : (
            <>
              <button className={styles.mainButton} onClick={handleToggle}>
                <Text>{view.mainButtonLabel}</Text>
              </button>
              <button className={styles.ghostButton} onClick={handleReset}>
                <Text>Reset</Text>
              </button>
            </>
          )}
        </div>
        {view.canSkip && (
          <button
            className={styles.skipButton}
            onClick={handleSkip}
            title="דילוג לסט הבא (N)"
            dir="rtl"
          >
            <Text>דילוג לסט הבא ›</Text>
          </button>
        )}
      </div>
      <div className={styles.exercisePanel} ref={exercisesRef}>
        <ExerciseBoxes
          options={info.options}
          shared={info.shared}
          titles={info.titles}
          defaultTitles={getDefaultOptionTitles(workoutClass, part)}
          round={view.highlightedRound}
          isExerciseHighlighted={isExerciseHighlighted}
          isSeparate={info.isSeparate}
        >
          {isPreviewShown && nextPart && <NextPartPreview part={nextPart} />}
        </ExerciseBoxes>
      </div>
    </section>
  );
};

export default PlayerScreen;
