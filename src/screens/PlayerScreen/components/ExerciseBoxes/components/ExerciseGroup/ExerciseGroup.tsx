import React from "react";
import { groupLinesIntoBoxes } from "@/utils/exerciseUtils";
import { joinClassNames } from "@/utils/classNameUtils";
import ExerciseBox from "@/screens/PlayerScreen/components/ExerciseBoxes/components/ExerciseBox";
import styles from "./ExerciseGroup.module.css";

interface Props {
  lines: string[];
  round: number;
  title?: string;
  isShared?: boolean;
}

// An option: a small heading and one row per exercise.
const ExerciseGroup: React.FC<Props> = ({ lines, round, title, isShared }) => (
  <section
    className={joinClassNames(
      styles.group,
      title && styles.titledGroup,
      title && isShared && styles.shared,
    )}
  >
    {title && (
      <h3 className={styles.groupTitle}>
        <bdi>{title}</bdi>
      </h3>
    )}
    {groupLinesIntoBoxes(lines).map((boxLines, boxIndex) => (
      <ExerciseBox key={boxIndex} lines={boxLines} round={round} />
    ))}
  </section>
);

export default ExerciseGroup;
