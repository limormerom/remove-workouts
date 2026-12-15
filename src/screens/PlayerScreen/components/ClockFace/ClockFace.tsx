import React from "react";
import styles from "./ClockFace.module.css";

interface Props {
  isDone: boolean;
  clockText: string;
}

const ClockFace: React.FC<Props> = ({ isDone, clockText }) => {
  if (isDone) {
    return <span className={styles.doneText}>Done!</span>;
  }

  return clockText;
};

export default ClockFace;
