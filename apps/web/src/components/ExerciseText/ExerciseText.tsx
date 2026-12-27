import React, { Fragment } from "react";
import { Text } from "@components/Text";
import { splitAlternatives } from "@/utils/alternativeUtils";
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
          <span className={styles.note}>
            <Text color="faint" isBold={false}>
              {piece.text}
            </Text>
          </span>
        )}
        {!piece.isNote &&
          splitAlternatives(piece.text).map((name, nameIndex) => (
            <Fragment key={nameIndex}>
              {nameIndex === 0 && <Text>{name}</Text>}
              {nameIndex > 0 && (
                <span className={styles.alternative}>
                  <span className={styles.or}>
                    <Text color="gold">or</Text>
                  </span>
                  <Text>{name}</Text>
                </span>
              )}
            </Fragment>
          ))}
      </Fragment>
    ))}
  </>
);

export default ExerciseText;
