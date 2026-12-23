import React, { Fragment } from "react";
import { Text } from "@components/Text";
import { getOptionTitle, SHARED_OPTIONS_TITLE } from "@/utils/exerciseUtils";
import ExerciseGroup from "./components/ExerciseGroup";
import styles from "./ExerciseBoxes.module.css";

interface Props {
  options: string[][];
  shared: string[];
  titles: (string | undefined)[];
  fixedTitles?: string[];
  round: number;
  isExerciseHighlighted: boolean;
  isSeparate: boolean;
}

const ExerciseBoxes: React.FC<React.PropsWithChildren<Props>> = ({
  options,
  shared,
  titles,
  fixedTitles,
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
          title={getOptionTitle(titles, options, optionIndex, fixedTitles)}
        />
      </Fragment>
    ))}
    {shared.length > 0 && (
      <>
        <div className={styles.or}>
          <Text color="gold">{SHARED_OPTIONS_TITLE.toUpperCase()}</Text>
        </div>
        <ExerciseGroup
          lines={shared}
          round={round}
          isExerciseHighlighted={isExerciseHighlighted}
          isSeparate={isSeparate}
          isShared
        />
      </>
    )}
    {children}
  </div>
);

export default ExerciseBoxes;
