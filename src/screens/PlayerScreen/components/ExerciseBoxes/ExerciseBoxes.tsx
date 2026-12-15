import React, { Fragment } from "react";
import {
  getOptionTitle,
  groupLinesIntoBoxes,
  SHARED_OPTIONS_TITLE,
} from "@/utils/exerciseUtils";
import ExerciseBox from "./components/ExerciseBox";
import styles from "./ExerciseBoxes.module.css";

interface Props {
  options: string[][];
  shared: string[];
  titles: (string | undefined)[];
  round: number;
}

interface GroupProps {
  lines: string[];
  round: number;
  title?: string;
  isShared?: boolean;
}

const getGroupClassName = (title?: string, isShared?: boolean): string => {
  if (!title) {
    return styles.group;
  }

  return `${styles.group} ${styles.titledGroup} ${isShared ? styles.shared : ""}`;
};

// An option: a small heading and one row per exercise.
const ExerciseGroup: React.FC<GroupProps> = ({
  lines,
  round,
  title,
  isShared,
}) => (
  <section className={getGroupClassName(title, isShared)}>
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

const ExerciseBoxes: React.FC<Props> = ({ options, shared, titles, round }) => (
  <div className={styles.boxes}>
    {options.map((lines, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && <div className={styles.or}>או</div>}
        <ExerciseGroup
          lines={lines}
          round={round}
          title={getOptionTitle(titles, optionIndex, options.length)}
        />
      </Fragment>
    ))}
    {shared.length > 0 && (
      <ExerciseGroup
        lines={shared}
        round={round}
        title={SHARED_OPTIONS_TITLE}
        isShared
      />
    )}
  </div>
);

export default ExerciseBoxes;
