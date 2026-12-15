import React, { Fragment } from "react";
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
          <bdi className={styles.note} dir="rtl">
            {piece.text}
          </bdi>
        )}
        {!piece.isNote && piece.text}
      </Fragment>
    ))}
  </>
);

export default ExerciseText;
