import React from "react";
import { Text } from "@components/Text";
import styles from "./ClockFace.module.css";

interface Props {
  isDone: boolean;
  clockText: string;
}

const ClockFace: React.FC<Props> = ({ isDone, clockText }) => {
  if (isDone) {
    // The wrapper only makes "Done!" smaller than the clock digits.
    return (
      <span className={styles.doneText}>
        <Text>Done!</Text>
      </span>
    );
  }

  return <Text>{clockText}</Text>;
};

export default ClockFace;
