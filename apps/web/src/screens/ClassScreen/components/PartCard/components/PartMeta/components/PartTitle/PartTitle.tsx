import React from "react";
import { Text } from "@components/Text";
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
      {/* The wrapper only adds capitals and letter spacing */}
      <span className={styles.title}>
        <Text color="gold" isBold>
          {title}
        </Text>
      </span>
      {hasSeparator && " · "}
    </>
  );
};

export default PartTitle;
