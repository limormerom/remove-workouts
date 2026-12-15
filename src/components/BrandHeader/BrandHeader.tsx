import React from "react";
import { Link } from "react-router";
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
    <div className={styles.tagline} lang="he" dir="rtl">
      כוח · סיבולת · שיקום
    </div>
  </header>
);

export default BrandHeader;
