import { formatShortTime } from "@/utils/timeUtils";

const PartTiming = ({ info }) => {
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
