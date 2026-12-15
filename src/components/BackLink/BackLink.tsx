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
  <Link className={joinClassNames(styles.back, className)} to={to}>
    {`${label} →`}
  </Link>
);

export default BackLink;
