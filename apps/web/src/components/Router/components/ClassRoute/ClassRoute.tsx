import React from "react";
import { Navigate, useParams } from "react-router";
import { findClass } from "@components/Router/utils";
import { useClasses } from "@/hooks/useClasses";
import ClassScreen from "@/screens/ClassScreen";
import { getPartInfo } from "@/utils/workoutUtils";

const ClassRoute: React.FC = () => {
  const classes = useClasses();
  const { classId } = useParams();
  const workoutClass = findClass(classes, classId);
  if (!workoutClass) {
    return <Navigate to="/" replace />;
  }
  // Throws on invalid parts, so the route shows its error page.
  workoutClass.parts.forEach(getPartInfo);

  return (
    <ClassScreen
      key={workoutClass.id}
      workoutClass={workoutClass}
      classId={workoutClass.id}
    />
  );
};

export default ClassRoute;
