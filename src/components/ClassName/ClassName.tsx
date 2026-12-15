import React from "react";
import { Text } from "@components/Text";
import type { WorkoutClass } from "@/models";

interface Props {
  workoutClass: WorkoutClass;
}

const ClassName: React.FC<Props> = ({ workoutClass }) => {
  const hasCoach = Boolean(workoutClass.coach);

  return (
    <>
      <Text>{workoutClass.name}</Text>
      {hasCoach && (
        <>
          <Text color="gold"> · </Text>
          <Text color="muted" isBold>
            {workoutClass.coach}
          </Text>
        </>
      )}
    </>
  );
};

export default ClassName;
