import React, { Fragment } from "react";
import { Text } from "@components/Text";
import { splitNotes } from "@/utils/noteUtils";
import styles from "./ExerciseText.module.css";

interface Props {
  text: string;
}

const ExerciseText: React.FC<Props> = ({ text }) => (
  <>
    {splitNotes(text).map((piece, index) => (
      <Fragment key={index}>
        {piece.isNote && (
          // The wrapper only makes the note smaller than the exercise text.
          <span className={styles.note}>
            <Text color="faint" isBold={false}>
              {piece.text}
            </Text>
          </span>
        )}
        {!piece.isNote && <Text>{piece.text}</Text>}
      </Fragment>
    ))}
  </>
);

export default ExerciseText;
