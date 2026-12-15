import React from "react";
import { Card } from "@components/Card";
import { Text } from "@components/Text";
import type { Part } from "@/models";
import Options from "@/screens/ClassScreen/components/Options";
import { enterFullscreen } from "@/utils/fullscreenUtils";
import { getPartInfo } from "@/utils/workoutUtils";
import PartMeta from "./components/PartMeta";
import styles from "./PartCard.module.css";

interface Props {
  part: Part;
  partIndex: number;
  classIndex: number;
}

const PartCard: React.FC<Props> = ({ part, partIndex, classIndex }) => {
  const info = getPartInfo(part);
  const content = (
    <>
      <div className={styles.head}>
        <div className={styles.label}>
          <Text color="onAccent">{part.label}</Text>
        </div>
        <PartMeta part={part} info={info} />
      </div>
      {/* useFitPartsText finds the bodies by data-fit-body */}
      <div className={styles.body} data-fit-body>
        <Options
          options={info.options}
          shared={info.shared}
          titles={info.titles}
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
      to={`/class/${classIndex}/part/${partIndex}`}
      onClick={enterFullscreen}
    >
      {content}
    </Card>
  );
};

export default PartCard;
