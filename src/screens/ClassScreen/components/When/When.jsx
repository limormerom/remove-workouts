import { Fragment } from "react";
import { formatDate } from "@/utils/dateUtils";
import { formatHour } from "@/utils/workoutUtils";

const When = ({ workoutClass }) => {
  const parts = [
    formatDate(workoutClass.date),
    formatHour(workoutClass),
  ].filter(Boolean);
  if (parts.length === 0) {
    return null;
  }

  return (
    <div className="when">
      {parts.map((text, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="sep">·</span>}
          {text}
        </Fragment>
      ))}
    </div>
  );
};

export default When;
