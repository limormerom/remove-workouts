import React from "react";
import type { WorkoutClass } from "@/models";
import styles from "./ClassName.module.css";

interface Props {
  workoutClass: WorkoutClass;
}

const ClassName: React.FC<Props> = ({ workoutClass }) => {
  const hasCoach = Boolean(workoutClass.coach);

  return (
    <>
      <bdi>{workoutClass.name}</bdi>
      {hasCoach && (
        <>
          <span className={styles.sep}> · </span>
          <bdi className={styles.coach}>{workoutClass.coach}</bdi>
        </>
      )}
    </>
  );
};

export default ClassName;
