import React from "react";
import styles from "./Notice.module.css";

interface Props {
  as?: "div" | "p";
  children: React.ReactNode;
}

const Notice: React.FC<Props> = ({ as: Tag = "div", children }) => (
  <Tag className={styles.notice}>{children}</Tag>
);

export default Notice;
