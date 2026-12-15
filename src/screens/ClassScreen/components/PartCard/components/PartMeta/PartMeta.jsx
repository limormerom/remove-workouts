import PartTitle from "./components/PartTitle";
import PartTiming from "./components/PartTiming";

const PartMeta = ({ part, info }) => {
  if (info.isUntimed) {
    return (
      <span className="part-meta">
        <PartTitle title={part.title} />
      </span>
    );
  }
  if (!part.interval) {
    return (
      <span className="part-meta">
        <PartTitle title={part.title} hasSeparator />
        Total <span className="num">{info.totalText}</span>
      </span>
    );
  }

  return (
    <span className="part-meta">
      <PartTitle title={part.title} hasSeparator />
      <PartTiming info={info} /> · <span className="num">{info.rounds}</span>{" "}
      rounds · Total <span className="num">{info.totalText}</span>
    </span>
  );
};

export default PartMeta;
