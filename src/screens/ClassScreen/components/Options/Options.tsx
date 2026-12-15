import React, { Fragment } from "react";

interface Props {
  options: string[][];
}

const Options: React.FC<Props> = ({ options }) => (
  <div className="options">
    {options.map((exercises, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && <div className="or">OR</div>}
        <ul>
          {exercises.map((exercise, exerciseIndex) => (
            <li key={exerciseIndex}>{exercise}</li>
          ))}
        </ul>
      </Fragment>
    ))}
  </div>
);

export default Options;
