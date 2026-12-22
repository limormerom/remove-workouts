import React, { Fragment } from "react";
import { Text } from "@components/Text";
import { getOptionTitle, SHARED_OPTIONS_TITLE } from "@/utils/exerciseUtils";
import ExerciseGroup from "./components/ExerciseGroup";
import styles from "./ExerciseBoxes.module.css";

interface Props {
  options: string[][];
  shared: string[];
  titles: (string | undefined)[];
  defaultTitles: string[];
  round: number;
  isExerciseHighlighted: boolean;
  isSeparate: boolean;
}

const ExerciseBoxes: React.FC<React.PropsWithChildren<Props>> = ({
  options,
  shared,
  titles,
  defaultTitles,
  round,
  isExerciseHighlighted,
  isSeparate,
  children,
}) => (
  <div className={styles.boxes}>
    {options.map((lines, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && (
          <div className={styles.or}>
            <Text color="gold">OR</Text>
          </div>
        )}
        <ExerciseGroup
          lines={lines}
          round={round}
          isExerciseHighlighted={isExerciseHighlighted}
          isSeparate={isSeparate}
          title={getOptionTitle(
            titles,
            optionIndex,
            options.length,
            defaultTitles,
          )}
        />
      </Fragment>
    ))}
    {shared.length > 0 && (
      <ExerciseGroup
        lines={shared}
        round={round}
        isExerciseHighlighted={isExerciseHighlighted}
        isSeparate={isSeparate}
        title={SHARED_OPTIONS_TITLE}
        isShared
      />
    )}
    {children}
  </div>
);

export default ExerciseBoxes;
