import React from "react";
import { joinClassNames } from "@/utils/classNameUtils";
import type { TextColor, TextSize } from "./types";
import styles from "./Text.module.css";

interface Props {
  size?: TextSize;
  /** true: bold, false: regular, not given: the parent's weight. */
  isBold?: boolean;
  color?: TextColor;
}

const SIZE_CLASS_NAMES: Record<TextSize, string> = {
  inherit: styles.inheritSize,
  xs: styles.xs,
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
  xl: styles.xl,
  xxl: styles.xxl,
  xxxl: styles.xxxl,
};

const COLOR_CLASS_NAMES: Record<TextColor, string> = {
  inherit: styles.inheritColor,
  text: styles.text,
  muted: styles.muted,
  faint: styles.faint,
  gold: styles.gold,
  onAccent: styles.onAccent,
  error: styles.error,
};

// The one text component of the app: a size, bold or not, and a palette color.
// It renders <bdi>, so Hebrew and English text keep their own direction
// (the direction is detected from the text).
const Text: React.FC<React.PropsWithChildren<Props>> = ({
  size = "inherit",
  isBold,
  color = "inherit",
  children,
}) => (
  <bdi
    className={joinClassNames(
      SIZE_CLASS_NAMES[size],
      COLOR_CLASS_NAMES[color],
      isBold === true && styles.bold,
      isBold === false && styles.regular,
    )}
  >
    {children}
  </bdi>
);

export default Text;
