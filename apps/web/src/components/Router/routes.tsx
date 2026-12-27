import React from "react";
import { Navigate, type RouteObject } from "react-router";
import ClassRoute from "@components/Router/components/ClassRoute";
import KeepAwakeLayout from "@components/Router/components/KeepAwakeLayout";
import PlayerRoute from "@components/Router/components/PlayerRoute";
import RouteError from "@components/Router/components/RouteError";
import TabataRoute from "@components/Router/components/TabataRoute";
import UploadLayout from "@components/Router/components/UploadLayout";
import WorkoutsGate from "@components/Router/components/WorkoutsGate";
import EditDayScreen from "@/screens/EditDayScreen";
import HomeScreen from "@/screens/HomeScreen";
import UploadScreen from "@/screens/UploadScreen";

export const routes: RouteObject[] = [
  {
    element: <KeepAwakeLayout />,
    errorElement: <RouteError />,
    children: [
      {
        element: <UploadLayout />,
        children: [
          { path: "/upload", element: <UploadScreen /> },
          { path: "/upload/day/:dayId", element: <EditDayScreen /> },
          {
            path: "/upload/draft/day/:dayId",
            element: <EditDayScreen isDraft />,
          },
        ],
      },
      {
        element: <WorkoutsGate />,
        children: [
          { path: "/", element: <HomeScreen /> },
          { path: "/week", element: <HomeScreen showWeek /> },
          { path: "/class/:classId", element: <ClassRoute /> },
          {
            path: "/class/:classId/part/:partIndex",
            element: <PlayerRoute />,
          },
          { path: "/class/:classId/tabata", element: <TabataRoute /> },
        ],
      },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
];
