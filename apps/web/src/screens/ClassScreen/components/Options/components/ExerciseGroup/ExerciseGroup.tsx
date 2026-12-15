import React from "react";
import { ExerciseText } from "@components/ExerciseText";
import { Text } from "@components/Text";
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
      <div className={styles.groupTitle}>
        <Text color={isShared ? "faint" : "gold"} isBold>
          {title}
        </Text>
      </div>
    )}
    <ul className={styles.exercises}>
      {groupLinesIntoBoxes(lines).map((boxLines, boxIndex) => (
        <li className={styles.exercise} key={boxIndex}>
          {boxLines.map((line, lineIndex) => (
            <div key={lineIndex}>
              {/* Rep-scheme lines under the exercise are dimmer */}
              <Text color={lineIndex === 0 ? "text" : "muted"}>
                <ExerciseText text={line} />
              </Text>
            </div>
          ))}
        </li>
      ))}
    </ul>
  </section>
);

export default ExerciseGroup;
