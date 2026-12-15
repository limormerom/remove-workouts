import React from "react";
import { ErrorPage } from "@components/ErrorPage";
import type { RouteView } from "@components/Router/types";
import { Page } from "@/enum";
import type { WorkoutClass } from "@/models";
import ClassScreen from "@/screens/ClassScreen";
import HomeScreen from "@/screens/HomeScreen";
import PlayerScreen from "@/screens/PlayerScreen";

interface Props {
  view: RouteView;
  classes: WorkoutClass[];
}

const RoutePage: React.FC<Props> = ({ view, classes }) => {
  if (view.page === Page.PLAYER) {
    return (
      <PlayerScreen
        key={`${view.classIndex}/${view.partIndex}`}
        workoutClass={view.workoutClass}
        classIndex={view.classIndex}
        part={view.part}
        info={view.info}
      />
    );
  }
  if (view.page === Page.CLASS) {
    return (
      <ClassScreen
        key={view.classIndex}
        workoutClass={view.workoutClass}
        classIndex={view.classIndex}
      />
    );
  }
  if (view.page === Page.ERROR) {
    return <ErrorPage message={view.message} />;
  }

  return <HomeScreen classes={classes} />;
};

export default RoutePage;
