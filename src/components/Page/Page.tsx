import React from "react";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./Page.module.css";

interface Props {
  className?: string;
  children: React.ReactNode;
}

const Page: React.FC<Props> = ({ className, children }) => (
  <div className={joinClassNames(styles.page, className)}>{children}</div>
);

export default Page;
