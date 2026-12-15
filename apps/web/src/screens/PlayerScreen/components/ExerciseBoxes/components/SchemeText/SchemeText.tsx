import React, { Fragment } from "react";
import {
  getCurrentStepIndex,
  splitScheme,
} from "@/screens/PlayerScreen/utils/repScheme";
import { ExerciseText } from "@components/ExerciseText";
import { Text, type TextColor } from "@components/Text";
import styles from "./SchemeText.module.css";

interface Props {
  line: string;
  round: number;
}

const SchemeText: React.FC<Props> = ({ line, round }) => {
  const { text, steps } = splitScheme(line);
  if (!steps) {
    return <ExerciseText text={line} />;
  }
  const currentIndex = getCurrentStepIndex(round, steps.length);
  const hasCurrent = currentIndex >= 0;
  // Once a round is highlighted, the other numbers dim.
  const otherColor: TextColor = hasCurrent ? "faint" : "inherit";

  return (
    <>
      <ExerciseText text={text} />
      {/* The wrapper keeps the scheme on one line */}
      <span className={styles.steps}>
        {steps.map((step, index) => (
          <Fragment key={index}>
            {index > 0 && <Text color={otherColor}>/</Text>}
            {index === currentIndex && (
              // The wrapper only underlines this round's number
              <span className={styles.current}>
                <Text color="gold">{step}</Text>
              </span>
            )}
            {index !== currentIndex && <Text color={otherColor}>{step}</Text>}
          </Fragment>
        ))}
      </span>
    </>
  );
};

export default SchemeText;
