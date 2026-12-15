import React from "react";
import { Link } from "react-router";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./BackLink.module.css";

interface Props {
  to: string;
  label: string;
  className?: string;
}

const BackLink: React.FC<Props> = ({ to, label, className }) => (
  // Separate flex items, so in RTL the label is on the right and the arrow on its left: → היום
  <Link className={joinClassNames(styles.back, className)} to={to}>
    <bdi>{label}</bdi>
    <span aria-hidden="true">→</span>
  </Link>
);

export default BackLink;
