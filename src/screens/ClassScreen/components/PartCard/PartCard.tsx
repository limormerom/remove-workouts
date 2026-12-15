import React from "react";
import { Link } from "react-router";
import type { Part } from "@/models";
import Options from "@/screens/ClassScreen/components/Options";
import { enterFullscreen } from "@/utils/fullscreenUtils";
import { getPartInfo } from "@/utils/workoutUtils";
import PartMeta from "./components/PartMeta";

const PART_CARD_CLASS = "card part-card";

interface Props {
  part: Part;
  partIndex: number;
  classIndex: number;
}

const PartCard: React.FC<Props> = ({ part, partIndex, classIndex }) => {
  const info = getPartInfo(part);
  const content = (
    <>
      <div className="part-head">
        <span className="part-label">{part.label}</span>
        <PartMeta part={part} info={info} />
      </div>
      <div className="card-body">
        <Options options={info.options} shared={info.shared} />
      </div>
    </>
  );

  if (info.isUntimed) {
    return <div className={PART_CARD_CLASS}>{content}</div>;
  }

  return (
    <Link
      className={PART_CARD_CLASS}
      to={`/class/${classIndex}/part/${partIndex}`}
      onClick={enterFullscreen}
    >
      {content}
    </Link>
  );
};

export default PartCard;
