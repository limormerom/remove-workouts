import React from "react";
import { Text } from "@components/Text";
import IconButton from "@/screens/EditDayScreen/components/IconButton";
import type { ExerciseDraft, OptionDraft } from "@/screens/EditDayScreen/types";
import { createExercise } from "@/screens/EditDayScreen/utils/dayDraft";
import {
  removeItem,
  replaceItem,
} from "@/screens/EditDayScreen/utils/listUtils";
import styles from "./OptionEditor.module.css";

interface Props {
  option: OptionDraft;
  number: number;
  onChange: (option: OptionDraft) => void;
  onRemove?: () => void;
}

const OptionEditor: React.FC<Props> = ({
  option,
  number,
  onChange,
  onRemove,
}) => {
  const setExercises = (exercises: ExerciseDraft[]) =>
    onChange({ ...option, exercises });

  return (
    <div className={styles.option} dir="ltr">
      {onRemove && (
        <div className={styles.header}>
          <Text size="sm" color="gold" isBold>
            {option.title || `Option ${number}`}
          </Text>
          <IconButton
            icon="close"
            label={`הסרת אפשרות ${number}`}
            onClick={onRemove}
          />
        </div>
      )}
      <div className={styles.exercises}>
        {option.exercises.map((exercise, index) => (
          <div key={exercise.id} className={styles.exercise}>
            <textarea
              className={styles.input}
              dir="auto"
              rows={exercise.text.split("\n").length}
              value={exercise.text}
              placeholder="8 BB Back Squat"
              aria-label={`תרגיל ${index + 1}`}
              onChange={(event) =>
                setExercises(
                  replaceItem(option.exercises, {
                    ...exercise,
                    text: event.target.value,
                  }),
                )
              }
            />
            <IconButton
              icon="close"
              label={`הסרת תרגיל ${index + 1}`}
              onClick={() =>
                setExercises(removeItem(option.exercises, exercise.id))
              }
            />
          </div>
        ))}
        <button
          className={styles.add}
          type="button"
          dir="rtl"
          onClick={() => setExercises([...option.exercises, createExercise()])}
        >
          + תרגיל
        </button>
      </div>
    </div>
  );
};

export default OptionEditor;
