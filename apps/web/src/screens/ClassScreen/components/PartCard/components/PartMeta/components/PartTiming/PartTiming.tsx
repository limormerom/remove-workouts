import React from "react";
import { Text } from "@components/Text";
import type { TimedPartInfo } from "@/models";
import { formatShortTime } from "@/utils/timeUtils";

interface Props {
  info: TimedPartInfo;
}

// "Every 6:00", and "· 30 sec rest" when there is a rest after each round.
const PartTiming: React.FC<Props> = ({ info }) => (
  <>
    Every{" "}
    <Text color="text" isBold>
      {info.intervalText}
    </Text>
    {info.rest > 0 && (
      <>
        {" "}
        ·{" "}
        <Text color="text" isBold>
          {formatShortTime(info.rest)}
        </Text>{" "}
        rest
      </>
    )}
  </>
);

export default PartTiming;
