import React from "react";
import { Text } from "@components/Text";
import type { TimedPartInfo } from "@/models";
import { formatShortTime } from "@/utils/timeUtils";

interface Props {
  info: TimedPartInfo;
}

const PartTiming: React.FC<Props> = ({ info }) => {
  if (!info.rest) {
    return (
      <>
        Every{" "}
        <Text color="text" isBold>
          {info.intervalText}
        </Text>
      </>
    );
  }

  return (
    <>
      <Text color="text" isBold>
        {formatShortTime(info.work)}
      </Text>{" "}
      work /{" "}
      <Text color="text" isBold>
        {formatShortTime(info.rest)}
      </Text>{" "}
      rest
    </>
  );
};

export default PartTiming;
