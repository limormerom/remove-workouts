import React from "react";
import { ExerciseText } from "@components/ExerciseText";
import { Text } from "@components/Text";
import {
  formatDashedReps,
  groupLinesIntoBoxes,
  isDashedReps,
  splitRows,
} from "@/utils/exerciseUtils";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./ExerciseGroup.module.css";

interface Props {
  lines: string[];
  isSeparate: boolean;
  title?: string;
  isShared?: boolean;
}

const ExerciseGroup: React.FC<Props> = ({
  lines,
  isSeparate,
  title,
  isShared,
}) => (
  <section
    className={joinClassNames(
      title && styles.titledGroup,
      title && isShared && styles.shared,
    )}
  >
    {title && (
      <div className={styles.groupTitle}>
        <Text color={isShared ? "faint" : "gold"} isBold>
          {title}
        </Text>
      </div>
    )}
    <ul className={styles.exercises}>
      {groupLinesIntoBoxes(lines, isSeparate).map((boxLines, boxIndex) =>
        boxLines.length === 1 && isDashedReps(boxLines[0]) ? (
          <li
            className={joinClassNames(styles.exercise, styles.repsRow)}
            key={boxIndex}
          >
            <span className={styles.reps}>
              <Text color="gold" isBold>
                {formatDashedReps(boxLines[0])}
              </Text>
            </span>
          </li>
        ) : (
          <li className={styles.exercise} key={boxIndex}>
            {boxLines.map((line, lineIndex) =>
              splitRows(line).map((row, rowIndex) => (
                <div key={`${lineIndex}-${rowIndex}`}>
                  <Text color={lineIndex === 0 ? "text" : "muted"}>
                    <ExerciseText text={row} />
                  </Text>
                </div>
              )),
            )}
          </li>
        ),
      )}
    </ul>
  </section>
);

export default ExerciseGroup;
