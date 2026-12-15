import React, { Fragment } from "react";
import { groupLinesIntoBoxes } from "@/utils/exerciseUtils";
import ExerciseBox from "./components/ExerciseBox";

interface Props {
  options: string[][];
  shared: string[];
  round: number;
}

interface GroupProps {
  lines: string[];
  round: number;
}

const ExerciseGroup: React.FC<GroupProps> = ({ lines, round }) => (
  <div className="ex-group">
    {groupLinesIntoBoxes(lines).map((boxLines, boxIndex) => (
      <ExerciseBox key={boxIndex} lines={boxLines} round={round} />
    ))}
  </div>
);

const ExerciseBoxes: React.FC<Props> = ({ options, shared, round }) => (
  <div className="ex-boxes">
    {options.map((lines, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && <div className="ex-or">OR</div>}
        <ExerciseGroup lines={lines} round={round} />
      </Fragment>
    ))}
    {shared.length > 0 && (
      <>
        <div className="ex-or">BOTH</div>
        <ExerciseGroup lines={shared} round={round} />
      </>
    )}
  </div>
);

export default ExerciseBoxes;
