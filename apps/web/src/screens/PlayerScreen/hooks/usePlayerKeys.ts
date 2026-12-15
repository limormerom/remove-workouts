import { useHotkeys } from "react-hotkeys-hook";

export const usePlayerKeys = (onToggle: () => void, onReset: () => void) => {
  useHotkeys("space", onToggle, { preventDefault: true });
  useHotkeys("r, shift+r", onReset);
};
