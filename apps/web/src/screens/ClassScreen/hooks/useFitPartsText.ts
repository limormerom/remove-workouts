import { type RefObject, useEffect } from "react";
import type { WorkoutClass } from "@/models";
import { isHTMLElement } from "@/utils/domUtils";
import { fitText } from "@/utils/fitUtils";

const LANDSCAPE_QUERY = window.matchMedia("(orientation: landscape)");

const resetFit = (contents: HTMLElement[]) =>
  contents.forEach((content) => {
    content.style.fontSize = "";
    content.style.flexDirection = "";
  });

const fitAllParts = (grid: HTMLElement | null) => {
  if (!grid) {
    return;
  }
  const bodies = [...grid.querySelectorAll("[data-fit-body]")].filter(
    isHTMLElement,
  );
  const contents = bodies
    .map((body) => body.firstElementChild)
    .filter(isHTMLElement);
  if (!LANDSCAPE_QUERY.matches) {
    resetFit(contents);

    return;
  }
  const size = Math.min(...bodies.map((body) => fitText(body)));
  contents.forEach((content) => {
    content.style.fontSize = `${size}px`;
  });
};

export const useFitPartsText = (
  gridRef: RefObject<HTMLDivElement | null>,
  workoutClass: WorkoutClass,
) => {
  useEffect(() => {
    const effect = { isActive: true };
    const handleResize = () => fitAllParts(gridRef.current);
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
  }, [gridRef, workoutClass]);
};
