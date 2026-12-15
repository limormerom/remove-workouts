import React, { Fragment } from "react";
import {
  getCurrentStepIndex,
  splitScheme,
} from "@/screens/PlayerScreen/utils/repScheme";
import { ExerciseText } from "@components/ExerciseText";
import { joinClassNames } from "@/utils/classNameUtils";

interface Props {
  line: string;
  round: number;
}

const SchemeText: React.FC<Props> = ({ line, round }) => {
  const { text, steps } = splitScheme(line);
  if (!steps) {
    return <ExerciseText text={line} />;
  }
  const currentIndex = getCurrentStepIndex(round, steps.length);
  const hasCurrent = currentIndex >= 0;

  return (
    <>
      <ExerciseText text={text} />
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
