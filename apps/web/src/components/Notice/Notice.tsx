import React from "react";
import styles from "./Notice.module.css";

interface Props {
  as?: "div" | "p";
}

const Notice: React.FC<React.PropsWithChildren<Props>> = ({
  as: Tag = "div",
  children,
}) => <Tag className={styles.notice}>{children}</Tag>;

export default Notice;
