import React from "react";
import { Link } from "react-router";
import { Text } from "@components/Text";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./BrandHeader.module.css";

interface Props {
  /** Shrinks the header on landscape screens (class page). */
  isCompact?: boolean;
}

const BrandHeader: React.FC<Props> = ({ isCompact = false }) => (
  <header className={joinClassNames(styles.brand, isCompact && styles.compact)}>
    <Link to="/">
      <img className={styles.logo} src="logo-light.webp" alt="RE MOVE" />
    </Link>
    <div className={styles.tagline} lang="he">
      <Text color="muted">כוח · סיבולת · שיקום</Text>
    </div>
  </header>
);

export default BrandHeader;
