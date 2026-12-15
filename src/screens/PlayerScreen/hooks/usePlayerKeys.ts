import { useEffect, useEffectEvent } from "react";

export const usePlayerKeys = (onToggle: () => void, onReset: () => void) => {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.code === "Space") {
      event.preventDefault();
      onToggle();

      return;
    }
    if (event.key === "r" || event.key === "R") {
      onReset();
    }
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    document.addEventListener("keydown", listener);

    return () => document.removeEventListener("keydown", listener);
  }, []);
};
