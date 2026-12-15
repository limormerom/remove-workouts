import React from "react";
import { ExerciseText } from "@components/ExerciseText";
import { groupLinesIntoBoxes } from "@/utils/exerciseUtils";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./ExerciseGroup.module.css";

interface Props {
  lines: string[];
  title?: string;
  isShared?: boolean;
}

// One row per exercise; rep-scheme lines stay in the row of their exercise.
const ExerciseGroup: React.FC<Props> = ({ lines, title, isShared }) => (
  <section
    className={joinClassNames(
      title && styles.titledGroup,
      title && isShared && styles.shared,
    )}
  >
    {title && (
      <h3 className={styles.groupTitle}>
        <bdi>{title}</bdi>
      </h3>
    )}
    <ul className={styles.exercises}>
      {groupLinesIntoBoxes(lines).map((boxLines, boxIndex) => (
        <li className={styles.exercise} key={boxIndex}>
          {boxLines.map((line, lineIndex) => (
            <span className={styles.line} key={lineIndex}>
              <ExerciseText text={line} />
            </span>
          ))}
        </li>
      ))}
    </ul>
  </section>
);

export default ExerciseGroup;
