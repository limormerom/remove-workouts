import React from "react";
import { Navigate, useParams } from "react-router";
import { findClass } from "@components/Router/utils";
import { useClasses } from "@/hooks/useClasses";
import TabataScreen from "@/screens/TabataScreen";
import { hasTabata } from "@/utils/workoutUtils";

const TabataRoute: React.FC = () => {
  const classes = useClasses();
  const { classId } = useParams();
  const workoutClass = findClass(classes, classId);
  if (!workoutClass) {
    return <Navigate to="/" replace />;
  }
  if (!hasTabata(workoutClass)) {
    return <Navigate to={`/class/${workoutClass.id}`} replace />;
  }

  return (
    <TabataScreen
      key={workoutClass.id}
      workoutClass={workoutClass}
      classId={workoutClass.id}
    />
  );
};

export default TabataRoute;
