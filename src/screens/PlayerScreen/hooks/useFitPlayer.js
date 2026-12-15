import { useEffect } from "react";
import { fitClock, fitText } from "@/utils/fitUtils";
import { formatTime } from "@/utils/timeUtils";

const MAX_EXERCISE_FONT_SIZE = 60;

export const useFitPlayer = ({ panelRef, clockRef, exercisesRef }, info) => {
  useEffect(() => {
    const effect = { isActive: true };
    const handleResize = () => {
      fitText(exercisesRef.current, MAX_EXERCISE_FONT_SIZE);
      fitClock(panelRef.current, clockRef.current, formatTime(info.interval));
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
  }, [panelRef, clockRef, exercisesRef, info]);
};
