import React, { useMemo } from "react";
import { createHashRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import type { WorkoutClass } from "@/models";
import { getRoutes } from "./routes";

interface Props {
  classes: WorkoutClass[];
}

const Router: React.FC<Props> = ({ classes }) => {
  const router = useMemo(() => createHashRouter(getRoutes(classes)), [classes]);

  return <RouterProvider router={router} />;
};

export default Router;
