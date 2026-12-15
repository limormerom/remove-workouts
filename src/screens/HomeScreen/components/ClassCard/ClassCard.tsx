import React from "react";
import { Card } from "@components/Card";
import { ClassName } from "@components/ClassName";
import { Text } from "@components/Text";
import type { WorkoutClass } from "@/models";
import { enterFullscreen } from "@/utils/fullscreenUtils";
import { formatHour } from "@/utils/workoutUtils";
import styles from "./ClassCard.module.css";

interface Props {
  workoutClass: WorkoutClass;
  index: number;
}

const ClassCard: React.FC<Props> = ({ workoutClass, index }) => {
  const hour = formatHour(workoutClass);
  const hasHour = Boolean(hour);

  return (
    <Card
      className={styles.classCard}
      to={`/class/${index}`}
      onClick={enterFullscreen}
    >
      <div>
        {hasHour && (
          <div className={styles.hour}>
            <Text size="sm" color="gold" isBold>
              {hour}
            </Text>
          </div>
        )}
        <div className={styles.name}>
          <ClassName workoutClass={workoutClass} />
        </div>
      </div>
      <div className={styles.arrow} aria-hidden="true">
        <Text color="onAccent">←</Text>
      </div>
    </Card>
  );
};

export default ClassCard;
