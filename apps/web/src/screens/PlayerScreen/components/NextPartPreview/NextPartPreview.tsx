import React, { memo } from "react";
import { Text } from "@components/Text";
import type { Part } from "@/models";
import { getExerciseNames } from "@/screens/PlayerScreen/utils/nextPartPreview";
import { getPartBadge } from "@/utils/workoutUtils";
import styles from "./NextPartPreview.module.css";

interface Props {
  part: Part;
}

const NextPartPreview: React.FC<Props> = ({ part }) => (
  <section className={styles.preview}>
    <div className={styles.title}>
      <Text color="faint" isBold>
        Next · <Text color="gold">{getPartBadge(part)}</Text>
        {part.title && <> · {part.title}</>}
      </Text>
    </div>
    {getExerciseNames(part).map((name, index) => (
      <div key={index}>
        <Text color="muted" isBold>
          {name}
        </Text>
      </div>
    ))}
  </section>
);

export default memo(NextPartPreview);
