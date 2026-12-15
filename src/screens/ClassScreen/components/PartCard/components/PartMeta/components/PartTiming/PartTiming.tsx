import React from "react";
import type { TimedPartInfo } from "@/models";
import { formatShortTime } from "@/utils/timeUtils";
import styles from "./PartTiming.module.css";

interface Props {
  info: TimedPartInfo;
}

const PartTiming: React.FC<Props> = ({ info }) => {
  if (!info.rest) {
    return (
      <>
        כל <span className={styles.num}>{info.intervalText}</span>
      </>
    );
  }

  return (
    <>
      <span className={styles.num}>{formatShortTime(info.work)}</span> עבודה /{" "}
      <span className={styles.num}>{formatShortTime(info.rest)}</span> מנוחה
    </>
  );
};

export default PartTiming;
