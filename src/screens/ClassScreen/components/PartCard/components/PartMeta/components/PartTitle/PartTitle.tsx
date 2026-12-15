import React from "react";
import styles from "./PartTitle.module.css";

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
      <span className={styles.title}>{title}</span>
      {hasSeparator && " · "}
    </>
  );
};

export default PartTitle;
