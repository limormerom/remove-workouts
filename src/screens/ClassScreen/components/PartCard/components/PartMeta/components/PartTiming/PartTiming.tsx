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
        Every <span className={styles.num}>{info.intervalText}</span>
      </>
    );
  }

  return (
    <>
      <span className={styles.num}>{formatShortTime(info.work, "sec")}</span>{" "}
      work /{" "}
      <span className={styles.num}>{formatShortTime(info.rest, "sec")}</span>{" "}
      rest
    </>
  );
};

export default PartTiming;
