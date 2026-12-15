import React, { Fragment } from "react";
import { ExerciseText } from "@components/ExerciseText";

interface Props {
  options: string[][];
  shared: string[];
}

const Options: React.FC<Props> = ({ options, shared }) => (
  <div className="options">
    {options.map((exercises, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && <div className="or">OR</div>}
        <ul>
          {exercises.map((exercise, exerciseIndex) => (
            <li key={exerciseIndex}>
              <ExerciseText text={exercise} />
            </li>
          ))}
        </ul>
      </Fragment>
    ))}
    {shared.length > 0 && (
      <>
        <div className="or">BOTH</div>
        <ul>
          {shared.map((exercise, exerciseIndex) => (
            <li key={exerciseIndex}>
              <ExerciseText text={exercise} />
            </li>
          ))}
        </ul>
      </>
    )}
  </div>
);

export default Options;
