import React from "react";
import { Navigate, useParams } from "react-router";
import { findClass, findTimedPart } from "@components/Router/utils";
import type { WorkoutClass } from "@/models";
import PlayerScreen from "@/screens/PlayerScreen";

interface Props {
  classes: WorkoutClass[];
}

const PlayerRoute: React.FC<Props> = ({ classes }) => {
  const { classIndex, partIndex } = useParams();
  const workoutClass = findClass(classes, classIndex);
  if (!workoutClass) {
    return <Navigate to="/" replace />;
  }
  const timedPart = findTimedPart(workoutClass, partIndex);
  if (!timedPart) {
    return <Navigate to={`/class/${classIndex}`} replace />;
  }

  return (
    <PlayerScreen
      key={`${classIndex}/${partIndex}`}
      workoutClass={workoutClass}
      classIndex={Number(classIndex)}
      part={timedPart.part}
      info={timedPart.info}
    />
  );
};

export default PlayerRoute;
