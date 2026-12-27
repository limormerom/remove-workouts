import React from "react";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./IconButton.module.css";

type IconName = "trash" | "close" | "chevron";

interface Props {
  icon: IconName;
  label: string;
  className?: string;
  isExpanded?: boolean;
  onClick: () => void;
}

const ICON_PATHS: Record<IconName, string> = {
  trash: "M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10.5 11v5M13.5 11v5",
  close: "m7 7 10 10M17 7 7 17",
  chevron: "m6 9 6 6 6-6",
};

const IconButton: React.FC<Props> = ({
  icon,
  label,
  className,
  isExpanded,
  onClick,
}) => (
  <button
    className={joinClassNames(
      styles.button,
      icon !== "chevron" && styles.danger,
      className,
    )}
    type="button"
    aria-label={label}
    aria-expanded={isExpanded}
    title={label}
    onClick={onClick}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICON_PATHS[icon]} />
    </svg>
  </button>
);

export default IconButton;
