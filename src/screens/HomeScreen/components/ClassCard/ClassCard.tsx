import React from "react";
import { ClassName } from "@components/ClassName";
import type { WorkoutClass } from "@/models";
import { enterFullscreen } from "@/utils/fullscreenUtils";
import { formatHour } from "@/utils/workoutUtils";

interface Props {
  workoutClass: WorkoutClass;
  index: number;
}

const ClassCard: React.FC<Props> = ({ workoutClass, index }) => {
  const hour = formatHour(workoutClass);
  const hasHour = Boolean(hour);

  return (
    <a
      className="card class-card"
      href={`#/class/${index}`}
      onClick={enterFullscreen}
    >
      <div>
        {hasHour && <div className="when">{hour}</div>}
        <div className="name">
          <ClassName workoutClass={workoutClass} />
        </div>
      </div>
      <span className="arrow" aria-hidden="true">
        →
      </span>
    </a>
  );
};

export default ClassCard;
