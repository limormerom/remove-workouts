import React from "react";
import type { WorkoutClass } from "@/models";
import { formatDate } from "@/utils/dateUtils";
import { formatHour } from "@/utils/workoutUtils";
import styles from "./When.module.css";

interface Props {
  workoutClass: WorkoutClass;
}

const When: React.FC<Props> = ({ workoutClass }) => {
  const date = formatDate(workoutClass.date);
  const hour = formatHour(workoutClass);
  if (!date && !hour) {
    return null;
  }

  return (
    <div className={styles.when}>
      {date}
      {date && hour && <span className={styles.sep}>·</span>}
      {/* Hour ranges such as 08:00–09:00 read left to right */}
      {hour && <bdi dir="ltr">{hour}</bdi>}
    </div>
  );
};

export default When;
