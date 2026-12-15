import { ClassName } from "@components/ClassName";
import { enterFullscreen } from "@/utils/fullscreenUtils";
import { formatHour } from "@/utils/workoutUtils";

const ClassCard = ({ workoutClass, index }) => {
  const hour = formatHour(workoutClass);
  const hasHour = Boolean(hour);

  return (
    <a
      className="card class-card"
      href={`#/class/${index}`}
      onClick={enterFullscreen}
    >
      <div>
        {hasHour && <div className="when">{hour}</div>}
        <div className="name">
          <ClassName workoutClass={workoutClass} />
        </div>
      </div>
      <span className="arrow" aria-hidden="true">
        →
      </span>
    </a>
  );
};

export default ClassCard;
