import React from "react";
import { Navigate, useParams } from "react-router";
import { findClass } from "@components/Router/utils";
import type { WorkoutClass } from "@/models";
import ClassScreen from "@/screens/ClassScreen";
import { getPartInfo } from "@/utils/workoutUtils";

interface Props {
  classes: WorkoutClass[];
}

const ClassRoute: React.FC<Props> = ({ classes }) => {
  const { classIndex } = useParams();
  const workoutClass = findClass(classes, classIndex);
  if (!workoutClass) {
    return <Navigate to="/" replace />;
  }
  // Throws on invalid parts, so the route shows its error page.
  workoutClass.parts.forEach(getPartInfo);

  return (
    <ClassScreen
      key={classIndex}
      workoutClass={workoutClass}
      classIndex={Number(classIndex)}
    />
  );
};

export default ClassRoute;
