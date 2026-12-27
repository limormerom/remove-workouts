import React from "react";
import { Text } from "@components/Text";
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
      {date && (
        <Text color="muted" isBold>
          {date}
        </Text>
      )}
      {date && hour && (
        <Text color="faint" isBold>
          ·
        </Text>
      )}
      {hour && (
        <Text color="gold" isBold>
          {hour}
        </Text>
      )}
    </div>
  );
};

export default When;
