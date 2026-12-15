import React, { Fragment } from "react";
import { ExerciseText } from "@components/ExerciseText";
import {
  getOptionTitle,
  groupLinesIntoBoxes,
  SHARED_OPTIONS_TITLE,
} from "@/utils/exerciseUtils";
import styles from "./Options.module.css";

interface Props {
  options: string[][];
  shared: string[];
  titles: (string | undefined)[];
}

interface GroupProps {
  lines: string[];
  title?: string;
  isShared?: boolean;
}

const getGroupClassName = (title?: string, isShared?: boolean): string => {
  if (!title) {
    return styles.group;
  }

  return `${styles.group} ${styles.titledGroup} ${isShared ? styles.shared : ""}`;
};

// One row per exercise; rep-scheme lines stay in the row of their exercise.
const ExerciseGroup: React.FC<GroupProps> = ({ lines, title, isShared }) => (
  <section className={getGroupClassName(title, isShared)}>
    {title && (
      <h3 className={styles.groupTitle}>
        <bdi>{title}</bdi>
      </h3>
    )}
    <ul className={styles.exercises} dir="ltr">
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

const Options: React.FC<Props> = ({ options, shared, titles }) => (
  <div className={styles.options}>
    {options.map((lines, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && <div className={styles.or}>או</div>}
        <ExerciseGroup
          lines={lines}
          title={getOptionTitle(titles, optionIndex, options.length)}
        />
      </Fragment>
    ))}
    {shared.length > 0 && (
      <ExerciseGroup lines={shared} title={SHARED_OPTIONS_TITLE} isShared />
    )}
  </div>
);

export default Options;
