import React from "react";
import { Link } from "react-router";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./BackButton.module.css";

interface Props {
  to: string;
  className?: string;
}

const BACK_TEXT = "חזור";

// The one back button of the app: "→ חזור".
// Separate flex items, so in RTL the text is on the right and the arrow on its left.
const BackButton: React.FC<Props> = ({ to, className }) => (
  <Link className={joinClassNames(styles.back, className)} to={to}>
    <bdi>{BACK_TEXT}</bdi>
    <span aria-hidden="true">→</span>
  </Link>
);

export default BackButton;
