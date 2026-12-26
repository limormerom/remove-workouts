import { type RefObject, useEffect } from "react";
import type { TimedPartInfo } from "@/models";
import { fitClock, fitLine, fitText } from "@/utils/fitUtils";
import { formatTime } from "@/utils/timeUtils";

const MAX_EXERCISE_FONT_SIZE = 60;

interface PlayerRefs {
  panelRef: RefObject<HTMLDivElement | null>;
  headingRef: RefObject<HTMLDivElement | null>;
  roundRef: RefObject<HTMLDivElement | null>;
  clockRef: RefObject<HTMLDivElement | null>;
  exercisesRef: RefObject<HTMLDivElement | null>;
}

export const useFitPlayer = (
  { panelRef, headingRef, roundRef, clockRef, exercisesRef }: PlayerRefs,
  info: TimedPartInfo,
  isPreviewShown: boolean,
  round: number,
) => {
  useEffect(() => {
    const panel = panelRef.current;
    const roundLine = roundRef.current;
    if (panel && roundLine) {
      fitLine(roundLine, panel);
    }
  }, [panelRef, roundRef, round]);

  useEffect(() => {
    const effect = { isActive: true };
    const handleResize = () => {
      const panel = panelRef.current;
      const heading = headingRef.current;
      const roundLine = roundRef.current;
      const clock = clockRef.current;
      const exercises = exercisesRef.current;
      if (!panel || !heading || !roundLine || !clock || !exercises) {
        return;
      }
      fitText(exercises, MAX_EXERCISE_FONT_SIZE);
      fitLine(heading, panel);
      fitLine(roundLine, panel);
      fitClock(panel, clock, formatTime(info.interval));
    };
    const fitWhenFontsReady = async () => {
      await document.fonts?.ready;
      if (effect.isActive) {
        handleResize();
      }
    };
    window.addEventListener("resize", handleResize);
    const frame = requestAnimationFrame(handleResize);
    fitWhenFontsReady();

    return () => {
      effect.isActive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
    };
  }, [
    panelRef,
    headingRef,
    roundRef,
    clockRef,
    exercisesRef,
    info,
    isPreviewShown,
  ]);
};
