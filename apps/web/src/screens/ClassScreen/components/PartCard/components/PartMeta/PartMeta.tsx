import React from "react";
import { Text } from "@components/Text";
import type { Part, PartInfo } from "@/models";
import PartTiming from "./components/PartTiming";
import PartTitle from "./components/PartTitle";
import styles from "./PartMeta.module.css";

interface Props {
  part: Part;
  info: PartInfo;
}

const PartMeta: React.FC<Props> = ({ part, info }) => {
  if (info.isUntimed) {
    return (
      <div className={styles.meta}>
        <Text color="faint">
          <PartTitle title={part.title} />
        </Text>
      </div>
    );
  }
  if (!part.interval) {
    return (
      <div className={styles.meta}>
        <Text color="faint">
          <PartTitle title={part.title} hasSeparator />
          Total{" "}
          <Text color="text" isBold>
            {info.totalText}
          </Text>
        </Text>
      </div>
    );
  }

  return (
    <div className={styles.meta}>
      <Text color="faint">
        <PartTitle title={part.title} hasSeparator />
        <PartTiming info={info} /> ·{" "}
        <Text color="text" isBold>
          {info.rounds}
        </Text>{" "}
        rounds · Total{" "}
        <Text color="text" isBold>
          {info.totalText}
        </Text>
      </Text>
    </div>
  );
};

export default PartMeta;
