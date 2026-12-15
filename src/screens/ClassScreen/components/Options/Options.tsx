import React, { Fragment } from "react";
import { ExerciseText } from "@components/ExerciseText";
import styles from "./Options.module.css";

interface Props {
  options: string[][];
  shared: string[];
}

const Options: React.FC<Props> = ({ options, shared }) => (
  <div className={styles.options}>
    {options.map((exercises, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && <div className={styles.or}>OR</div>}
        <ul className={styles.exercises}>
          {exercises.map((exercise, exerciseIndex) => (
            <li className={styles.exercise} key={exerciseIndex}>
              <ExerciseText text={exercise} />
            </li>
          ))}
        </ul>
      </Fragment>
    ))}
    {shared.length > 0 && (
      <>
        <div className={styles.or}>BOTH</div>
        <ul className={styles.exercises}>
          {shared.map((exercise, exerciseIndex) => (
            <li className={styles.exercise} key={exerciseIndex}>
              <ExerciseText text={exercise} />
            </li>
          ))}
        </ul>
      </>
    )}
  </div>
);

export default Options;
