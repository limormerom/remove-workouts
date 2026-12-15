import React from "react";
import type { WorkoutClass } from "@/models";

interface Props {
  workoutClass: WorkoutClass;
}

const ClassName: React.FC<Props> = ({ workoutClass }) => {
  const hasCoach = Boolean(workoutClass.coach);

  return (
    <>
      {workoutClass.name}
      {hasCoach && (
        <>
          <span className="sep"> · </span>
          <bdi className="coach">{workoutClass.coach}</bdi>
        </>
      )}
    </>
  );
};

export default ClassName;
