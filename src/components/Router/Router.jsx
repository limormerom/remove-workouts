import { useMemo } from "react";
import { ErrorBoundary } from "@components/ErrorBoundary";
import { useHash } from "@/hooks/useHash";
import RoutePage from "./components/RoutePage";
import { getView } from "./utils";

const Router = ({ classes }) => {
  const hash = useHash();
  const view = useMemo(() => getView(classes, hash), [classes, hash]);

  return (
    <ErrorBoundary key={hash}>
      <RoutePage view={view} classes={classes} />
    </ErrorBoundary>
  );
};

export default Router;
