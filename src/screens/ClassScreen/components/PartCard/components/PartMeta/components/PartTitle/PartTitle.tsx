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
      <bdi className={styles.title}>{title}</bdi>
      {hasSeparator && " · "}
    </>
  );
};

export default PartTitle;
