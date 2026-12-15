import React from "react";
import { useRouteError } from "react-router";
import { ErrorPage } from "@components/ErrorPage";
import { getErrorMessage } from "@/utils/errorUtils";

const RouteError: React.FC = () => {
  const error = useRouteError();

  return <ErrorPage message={getErrorMessage(error)} />;
};

export default RouteError;
