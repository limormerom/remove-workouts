import React, { useMemo } from "react";
import { ErrorBoundary } from "@components/ErrorBoundary";
import RoutePage from "@components/Router/components/RoutePage";
import { getView } from "@components/Router/utils";
import { useHash } from "@/hooks/useHash";
import type { WorkoutClass } from "@/models";

interface Props {
  classes: WorkoutClass[];
}

const Router: React.FC<Props> = ({ classes }) => {
  const hash = useHash();
  const view = useMemo(() => getView(classes, hash), [classes, hash]);

  return (
    <ErrorBoundary key={hash}>
      <RoutePage view={view} classes={classes} />
    </ErrorBoundary>
  );
};

export default Router;
