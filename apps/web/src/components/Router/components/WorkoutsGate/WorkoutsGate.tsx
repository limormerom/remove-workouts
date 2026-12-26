import React from "react";
import { Outlet } from "react-router";
import { useWorkouts } from "@/hooks/useWorkouts";
import LoadErrorScreen from "@/screens/LoadErrorScreen";
import { getErrorMessage } from "@/utils/errorUtils";

const WorkoutsGate: React.FC = () => {
  const { data: classes, error, isFetching, refetch } = useWorkouts();

  if (classes) {
    return <Outlet context={classes} />;
  }
  if (error) {
    return (
      <LoadErrorScreen
        message={getErrorMessage(error)}
        isRetrying={isFetching}
        onRetry={() => refetch()}
      />
    );
  }

  return null;
};

export default WorkoutsGate;
