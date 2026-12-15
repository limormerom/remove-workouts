const PartTitle = ({ title, hasSeparator = false }) => {
  if (!title) {
    return null;
  }

  return (
    <>
      <span className="part-title">{title}</span>
      {hasSeparator && " · "}
    </>
  );
};

export default PartTitle;
