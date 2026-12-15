import { Router } from "@components/Router";
import FilePickerScreen from "@/screens/FilePickerScreen";
import { LOAD_STATUS, useWorkouts } from "@/hooks/useWorkouts";

const App = () => {
  const { workouts, handleJsonLoad, handleLoadError } = useWorkouts();

  if (workouts.status === LOAD_STATUS.LOADING) {
    return null;
  }
  if (workouts.status === LOAD_STATUS.PICKER) {
    return (
      <FilePickerScreen
        error={workouts.error}
        onJsonLoad={handleJsonLoad}
        onLoadError={handleLoadError}
      />
    );
  }

  return <Router classes={workouts.classes} />;
};

export default App;
