import { enterFullscreen } from "@/utils/fullscreenUtils";
import { getPartInfo } from "@/utils/workoutUtils";
import Options from "@/screens/ClassScreen/components/Options";
import PartMeta from "./components/PartMeta";

const PART_CARD_CLASS = "card part-card";

const PartCard = ({ part, partIndex, classIndex }) => {
  const info = getPartInfo(part);
  const content = (
    <>
      <div className="part-head">
        <span className="part-label">{part.label}</span>
        <PartMeta part={part} info={info} />
      </div>
      <div className="card-body">
        <Options options={info.options} />
      </div>
    </>
  );

  if (info.isUntimed) {
    return <div className={PART_CARD_CLASS}>{content}</div>;
  }

  return (
    <a
      className={PART_CARD_CLASS}
      href={`#/class/${classIndex}/part/${partIndex}`}
      onClick={enterFullscreen}
    >
      {content}
    </a>
  );
};

export default PartCard;
