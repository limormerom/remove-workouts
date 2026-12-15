import React from "react";
import { Router } from "@components/Router";
import { LoadStatus } from "@/enum";
import { useWorkouts } from "@/hooks/useWorkouts";
import FilePickerScreen from "@/screens/FilePickerScreen";

const App: React.FC = () => {
  const { workouts, handleJsonLoad, handleLoadError } = useWorkouts();

  if (workouts.status === LoadStatus.LOADING) {
    return null;
  }
  if (workouts.status === LoadStatus.PICKER) {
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
