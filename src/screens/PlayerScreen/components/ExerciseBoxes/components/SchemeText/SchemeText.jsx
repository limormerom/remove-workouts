import { Fragment } from "react";
import { joinClassNames } from "@/utils/classNameUtils";
import {
  getCurrentStepIndex,
  splitScheme,
} from "@/screens/PlayerScreen/utils/repScheme";

const SchemeText = ({ line, round }) => {
  const { text, steps } = splitScheme(line);
  if (!steps) {
    return line;
  }
  const currentIndex = getCurrentStepIndex(round, steps.length);
  const hasCurrent = currentIndex >= 0;

  return (
    <>
      {text}
      <span
        className={joinClassNames("rep-steps", hasCurrent && "has-current")}
      >
        {steps.map((step, index) => (
          <Fragment key={index}>
            {index > 0 && <span className="rep-sep">/</span>}
            <span
              className={joinClassNames(
                "rep-step",
                index === currentIndex && "current",
              )}
            >
              {step}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
};

export default SchemeText;
