import { Fragment } from "react";
import { groupLinesIntoBoxes } from "@/screens/PlayerScreen/utils/repScheme";
import ExerciseBox from "./components/ExerciseBox";

const ExerciseBoxes = ({ options, round }) => (
  <div className="ex-boxes">
    {options.map((lines, optionIndex) => (
      <Fragment key={optionIndex}>
        {optionIndex > 0 && <div className="ex-or">OR</div>}
        <div className="ex-group">
          {groupLinesIntoBoxes(lines).map((boxLines, boxIndex) => (
            <ExerciseBox key={boxIndex} lines={boxLines} round={round} />
          ))}
        </div>
      </Fragment>
    ))}
  </div>
);

export default ExerciseBoxes;
