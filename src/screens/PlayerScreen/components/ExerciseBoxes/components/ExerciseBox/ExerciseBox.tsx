import React from "react";
import SchemeText from "@/screens/PlayerScreen/components/ExerciseBoxes/components/SchemeText";
import styles from "./ExerciseBox.module.css";

interface Props {
  lines: string[];
  round: number;
}

const ExerciseBox: React.FC<Props> = ({ lines, round }) => {
  const [exercise, ...repLines] = lines;

  return (
    <div className={styles.box} dir="ltr">
      <span>
        <SchemeText line={exercise} round={round} />
      </span>
      {repLines.map((repLine, index) => (
        <span className={styles.reps} key={index}>
          <SchemeText line={repLine} round={round} />
        </span>
      ))}
    </div>
  );
};

export default ExerciseBox;
