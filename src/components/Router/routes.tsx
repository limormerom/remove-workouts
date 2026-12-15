import React from "react";
import { Navigate, type RouteObject } from "react-router";
import ClassRoute from "@components/Router/components/ClassRoute";
import PlayerRoute from "@components/Router/components/PlayerRoute";
import RouteError from "@components/Router/components/RouteError";
import type { WorkoutClass } from "@/models";
import HomeScreen from "@/screens/HomeScreen";

export const getRoutes = (classes: WorkoutClass[]): RouteObject[] => [
  {
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <HomeScreen classes={classes} /> },
      { path: "/week", element: <HomeScreen classes={classes} showWeek /> },
      { path: "/class/:classIndex", element: <ClassRoute classes={classes} /> },
      {
        path: "/class/:classIndex/part/:partIndex",
        element: <PlayerRoute classes={classes} />,
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
];
