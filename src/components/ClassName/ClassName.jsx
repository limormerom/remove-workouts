const ClassName = ({ workoutClass }) => {
  const hasCoach = Boolean(workoutClass.coach);

  return (
    <>
      {workoutClass.name}
      {hasCoach && (
        <>
          <span className="sep"> · </span>
          <bdi className="coach">{workoutClass.coach}</bdi>
        </>
      )}
    </>
  );
};

export default ClassName;
