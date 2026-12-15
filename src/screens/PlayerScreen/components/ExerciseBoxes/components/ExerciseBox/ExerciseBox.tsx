import React from "react";
import SchemeText from "@/screens/PlayerScreen/components/ExerciseBoxes/components/SchemeText";

interface Props {
  lines: string[];
  round: number;
}

const ExerciseBox: React.FC<Props> = ({ lines, round }) => {
  const [exercise, ...repLines] = lines;

  return (
    <div className="ex-box">
      <span>
        <SchemeText line={exercise} round={round} />
      </span>
      {repLines.map((repLine, index) => (
        <span className="reps" key={index}>
          <SchemeText line={repLine} round={round} />
        </span>
      ))}
    </div>
  );
};

export default ExerciseBox;
