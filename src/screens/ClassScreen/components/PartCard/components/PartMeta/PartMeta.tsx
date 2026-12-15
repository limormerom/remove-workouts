import React from "react";
import type { Part, PartInfo } from "@/models";
import PartTiming from "./components/PartTiming";
import PartTitle from "./components/PartTitle";
import styles from "./PartMeta.module.css";

interface Props {
  part: Part;
  info: PartInfo;
}

const PartMeta: React.FC<Props> = ({ part, info }) => {
  const { num } = styles;

  if (info.isUntimed) {
    return (
      <span className={styles.meta}>
        <PartTitle title={part.title} />
      </span>
    );
  }
  if (!part.interval) {
    return (
      <span className={styles.meta}>
        <PartTitle title={part.title} hasSeparator />
        Total <span className={num}>{info.totalText}</span>
      </span>
    );
  }

  return (
    <span className={styles.meta}>
      <PartTitle title={part.title} hasSeparator />
      <PartTiming info={info} /> · <span className={num}>{info.rounds}</span>{" "}
      rounds · Total <span className={num}>{info.totalText}</span>
    </span>
  );
};

export default PartMeta;
