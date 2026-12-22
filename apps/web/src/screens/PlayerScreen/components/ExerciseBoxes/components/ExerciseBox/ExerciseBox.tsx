import React from "react";
import { Text, type TextColor } from "@components/Text";
import SchemeText from "@/screens/PlayerScreen/components/ExerciseBoxes/components/SchemeText";
import { joinClassNames } from "@/utils/classNameUtils";
import {
  formatDashedReps,
  isDashedReps,
  splitRows,
} from "@/utils/exerciseUtils";
import styles from "./ExerciseBox.module.css";

interface Props {
  lines: string[];
  round: number;
  /** EMOM / Swap: this round's exercise */
  isCurrent?: boolean;
  /** EMOM / Swap: another exercise is this round's */
  isDimmed?: boolean;
}

const getExerciseColor = (
  isCurrent?: boolean,
  isDimmed?: boolean,
): TextColor => {
  if (isCurrent) {
    return "gold";
  }
  if (isDimmed) {
    return "faint";
  }

  return "inherit";
};

const ExerciseBox: React.FC<Props> = ({
  lines,
  round,
  isCurrent,
  isDimmed,
}) => {
  const [exercise, ...repLines] = lines;

  if (repLines.length === 0 && isDashedReps(exercise)) {
    return (
      <div className={joinClassNames(styles.box, styles.repsBox)}>
        <span className={styles.reps}>
          <Text color="gold" isBold>
            {formatDashedReps(exercise)}
          </Text>
        </span>
      </div>
    );
  }

  return (
    <div className={styles.box}>
      {/* "\n" in a line starts a new row */}
      {splitRows(exercise).map((row, rowIndex) => (
        <div key={rowIndex}>
          <Text color={getExerciseColor(isCurrent, isDimmed)} isBold>
            <SchemeText line={row} round={round} />
          </Text>
        </div>
      ))}
      {repLines.flatMap(splitRows).map((repLine, index) => (
        <div key={`rep-${index}`}>
          <Text color="muted" isBold>
            <SchemeText line={repLine} round={round} />
          </Text>
        </div>
      ))}
    </div>
  );
};

export default ExerciseBox;
