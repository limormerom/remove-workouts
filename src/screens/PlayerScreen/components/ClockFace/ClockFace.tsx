import React from "react";

interface Props {
  isDone: boolean;
  clockText: string;
}

const ClockFace: React.FC<Props> = ({ isDone, clockText }) => {
  if (isDone) {
    return <span className="done-text">Done!</span>;
  }

  return clockText;
};

export default ClockFace;
