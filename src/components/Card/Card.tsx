import React from "react";
import { Link } from "react-router";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./Card.module.css";

interface Props {
  className?: string;
  /** When given, the card is a link to this route. */
  to?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

const Card: React.FC<Props> = ({ className, to, onClick, children }) => {
  const cardClassName = joinClassNames(styles.card, className);

  if (!to) {
    return <div className={cardClassName}>{children}</div>;
  }

  return (
    <Link className={cardClassName} to={to} onClick={onClick}>
      {children}
    </Link>
  );
};

export default Card;
