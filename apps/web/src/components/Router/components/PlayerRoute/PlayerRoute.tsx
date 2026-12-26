import React from "react";
import { Navigate, useParams } from "react-router";
import { findClass, findTimedPart } from "@components/Router/utils";
import { useClasses } from "@/hooks/useClasses";
import PlayerScreen from "@/screens/PlayerScreen";

const PlayerRoute: React.FC = () => {
  const classes = useClasses();
  const { classId, partIndex } = useParams();
  const workoutClass = findClass(classes, classId);
  if (!workoutClass) {
    return <Navigate to="/" replace />;
  }
  const timedPart = findTimedPart(workoutClass, partIndex);
  if (!timedPart) {
    return <Navigate to={`/class/${workoutClass.id}`} replace />;
  }
  const nextPartIndex = String(Number(partIndex) + 1);
  const nextPartPath = findTimedPart(workoutClass, nextPartIndex)
    ? `/class/${workoutClass.id}/part/${nextPartIndex}`
    : undefined;

  return (
    <PlayerScreen
      key={`${workoutClass.id}/${partIndex}`}
      workoutClass={workoutClass}
      part={timedPart.part}
      info={timedPart.info}
      nextPart={workoutClass.parts[Number(partIndex) + 1]}
      nextPartPath={nextPartPath}
    />
  );
};

export default PlayerRoute;
