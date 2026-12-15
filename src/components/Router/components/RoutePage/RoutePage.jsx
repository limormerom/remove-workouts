import { ErrorPage } from "@components/ErrorPage";
import ClassScreen from "@/screens/ClassScreen";
import HomeScreen from "@/screens/HomeScreen";
import PlayerScreen from "@/screens/PlayerScreen";
import { PAGE } from "@components/Router/utils";

const RoutePage = ({ view, classes }) => {
  if (view.page === PAGE.PLAYER) {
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
  if (view.page === PAGE.CLASS) {
    return (
      <ClassScreen
        key={view.classIndex}
        workoutClass={view.workoutClass}
        classIndex={view.classIndex}
      />
    );
  }
  if (view.page === PAGE.ERROR) {
    return <ErrorPage message={view.message} />;
  }

  return <HomeScreen classes={classes} />;
};

export default RoutePage;
