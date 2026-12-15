import React, { Fragment } from "react";
import type { WorkoutClass } from "@/models";
import { formatDate } from "@/utils/dateUtils";
import { formatHour } from "@/utils/workoutUtils";
import styles from "./When.module.css";

interface Props {
  workoutClass: WorkoutClass;
}

const When: React.FC<Props> = ({ workoutClass }) => {
  const texts = [
    formatDate(workoutClass.date),
    formatHour(workoutClass),
  ].filter(Boolean);
  if (texts.length === 0) {
    return null;
  }

  return (
    <div className={styles.when}>
      {texts.map((text, index) => (
        <Fragment key={index}>
          {index > 0 && <span className={styles.sep}>·</span>}
          {text}
        </Fragment>
      ))}
    </div>
  );
};

export default When;
