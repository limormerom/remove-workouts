import React from "react";
import { Text } from "@components/Text";
import SchemeText from "@/screens/PlayerScreen/components/ExerciseBoxes/components/SchemeText";
import styles from "./ExerciseBox.module.css";

interface Props {
  lines: string[];
  round: number;
}

const ExerciseBox: React.FC<Props> = ({ lines, round }) => {
  const [exercise, ...repLines] = lines;

  return (
    <div className={styles.box}>
      <div>
        <Text isBold>
          <SchemeText line={exercise} round={round} />
        </Text>
      </div>
      {repLines.map((repLine, index) => (
        <div key={index}>
          <Text color="muted" isBold>
            <SchemeText line={repLine} round={round} />
          </Text>
        </div>
      ))}
    </div>
  );
};

export default ExerciseBox;
