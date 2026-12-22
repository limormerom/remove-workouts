import { type RefObject, useEffect } from "react";
import type { TimedPartInfo } from "@/models";
import { fitClock, fitLine, fitText } from "@/utils/fitUtils";
import { formatTime } from "@/utils/timeUtils";

const MAX_EXERCISE_FONT_SIZE = 60;

interface PlayerRefs {
  panelRef: RefObject<HTMLDivElement | null>;
  headingRef: RefObject<HTMLDivElement | null>;
  clockRef: RefObject<HTMLDivElement | null>;
  exercisesRef: RefObject<HTMLDivElement | null>;
}

export const useFitPlayer = (
  { panelRef, headingRef, clockRef, exercisesRef }: PlayerRefs,
  info: TimedPartInfo,
  // Refit when the exercise panel's content changes (the next-part preview)
  isPreviewShown: boolean,
) => {
  useEffect(() => {
    const effect = { isActive: true };
    const handleResize = () => {
      const panel = panelRef.current;
      const heading = headingRef.current;
      const clock = clockRef.current;
      const exercises = exercisesRef.current;
      if (!panel || !heading || !clock || !exercises) {
        return;
      }
      fitText(exercises, MAX_EXERCISE_FONT_SIZE);
      // The heading ("EMOM · Every 0:40 · Rest 20 sec") stays on one line.
      fitLine(heading, panel);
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
  }, [panelRef, headingRef, clockRef, exercisesRef, info, isPreviewShown]);
};
