import React from "react";
import { Text } from "@components/Text";
import { groupLinesIntoBoxes, isNoteLine } from "@/utils/exerciseUtils";
import { joinClassNames } from "@/utils/classNameUtils";
import ExerciseBox from "@/screens/PlayerScreen/components/ExerciseBoxes/components/ExerciseBox";
import styles from "./ExerciseGroup.module.css";

interface Props {
  lines: string[];
  round: number;
  isExerciseHighlighted: boolean;
  isSeparate: boolean;
  title?: string;
  isShared?: boolean;
}

const NO_BOX = -1;

// The box of this round's exercise, looping back to the first one. Notes
// ("*2 Min Rest*") are skipped.
const getCurrentBoxIndex = (
  boxes: string[][],
  round: number,
  isExerciseHighlighted: boolean,
): number => {
  if (!isExerciseHighlighted || round <= 0) {
    return NO_BOX;
  }
  const exerciseIndexes = boxes.flatMap(([line], index) =>
    isNoteLine(line) ? [] : [index],
  );
  if (exerciseIndexes.length === 0) {
    return NO_BOX;
  }

  return exerciseIndexes[(round - 1) % exerciseIndexes.length];
};

// An option: a small heading and one row per exercise.
const ExerciseGroup: React.FC<Props> = ({
  lines,
  round,
  isExerciseHighlighted,
  isSeparate,
  title,
  isShared,
}) => {
  const boxes = groupLinesIntoBoxes(lines, isSeparate);
  const currentIndex = getCurrentBoxIndex(boxes, round, isExerciseHighlighted);

  return (
    <section
      className={joinClassNames(
        styles.group,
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
      {boxes.map((boxLines, boxIndex) => (
        <ExerciseBox
          key={boxIndex}
          lines={boxLines}
          round={round}
          isCurrent={boxIndex === currentIndex}
          isDimmed={currentIndex !== NO_BOX && boxIndex !== currentIndex}
        />
      ))}
    </section>
  );
};

export default ExerciseGroup;
