import React from "react";
import { Card } from "@components/Card";
import { Text } from "@components/Text";
import type { Part, WorkoutClass } from "@/models";
import Options from "@/screens/ClassScreen/components/Options";
import { getDefaultOptionTitles } from "@/utils/exerciseUtils";
import { enterFullscreen } from "@/utils/fullscreenUtils";
import { joinClassNames } from "@/utils/classNameUtils";
import { getPartInfo, getShownType } from "@/utils/workoutUtils";
import PartMeta from "./components/PartMeta";
import styles from "./PartCard.module.css";

interface Props {
  part: Part;
  partIndex: number;
  workoutClass: WorkoutClass;
}

const PartCard: React.FC<Props> = ({ part, partIndex, workoutClass }) => {
  const info = getPartInfo(part);
  const shownType = getShownType(part);
  const content = (
    <>
      <div className={styles.head}>
        <div
          className={joinClassNames(
            styles.label,
            shownType && styles.typeLabel,
          )}
        >
          <Text color="onAccent">{shownType ?? part.label}</Text>
        </div>
        <PartMeta part={part} info={info} />
      </div>
      <div className={styles.body} data-fit-body>
        <Options
          options={info.options}
          shared={info.shared}
          titles={info.titles}
          defaultTitles={getDefaultOptionTitles(workoutClass, part)}
          isSeparate={info.isSeparate}
        />
      </div>
    </>
  );

  if (info.isUntimed) {
    return (
      <Card className={styles.partCard} dir="ltr">
        {content}
      </Card>
    );
  }

  return (
    <Card
      className={styles.partCard}
      dir="ltr"
      to={`/class/${workoutClass.id}/part/${partIndex}`}
      onClick={enterFullscreen}
    >
      {content}
    </Card>
  );
};

export default PartCard;
