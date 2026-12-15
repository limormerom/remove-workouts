import { useEffect, useEffectEvent } from "react";

export const usePlayerKeys = (onToggle, onReset) => {
  const handleKeyDown = useEffectEvent((event) => {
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
    const listener = (event) => handleKeyDown(event);
    document.addEventListener("keydown", listener);

    return () => document.removeEventListener("keydown", listener);
  }, []);
};
