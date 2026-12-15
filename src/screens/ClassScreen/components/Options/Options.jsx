import { Fragment } from "react";

const Options = ({ options }) => (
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
