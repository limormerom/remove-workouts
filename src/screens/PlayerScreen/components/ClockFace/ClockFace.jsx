const ClockFace = ({ isDone, clockText }) => {
  if (isDone) {
    return <span className="done-text">Done!</span>;
  }

  return clockText;
};

export default ClockFace;
