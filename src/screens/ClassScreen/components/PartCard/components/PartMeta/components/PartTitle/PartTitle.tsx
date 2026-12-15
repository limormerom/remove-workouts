import React from "react";

interface Props {
  title?: string;
  hasSeparator?: boolean;
}

const PartTitle: React.FC<Props> = ({ title, hasSeparator = false }) => {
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
