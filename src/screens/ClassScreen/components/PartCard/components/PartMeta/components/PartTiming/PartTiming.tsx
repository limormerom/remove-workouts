import React from "react";
import type { TimedPartInfo } from "@/models";
import { formatShortTime } from "@/utils/timeUtils";

interface Props {
  info: TimedPartInfo;
}

const PartTiming: React.FC<Props> = ({ info }) => {
  if (!info.rest) {
    return (
      <>
        Every <span className="num">{info.intervalText}</span>
      </>
    );
  }

  return (
    <>
      <span className="num">{formatShortTime(info.work)}</span> work /{" "}
      <span className="num">{formatShortTime(info.rest)}</span> rest
    </>
  );
};

export default PartTiming;
