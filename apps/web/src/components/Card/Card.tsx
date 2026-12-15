import React from "react";
import { Link } from "react-router";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./Card.module.css";

interface Props {
  className?: string;
  dir?: string;
  /** When given, the card is a link to this route. */
  to?: string;
  onClick?: () => void;
}

const Card: React.FC<React.PropsWithChildren<Props>> = ({
  className,
  dir,
  to,
  onClick,
  children,
}) => {
  const cardClassName = joinClassNames(styles.card, className);

  if (!to) {
    return (
      <div className={cardClassName} dir={dir}>
        {children}
      </div>
    );
  }

  return (
    <Link className={cardClassName} dir={dir} to={to} onClick={onClick}>
      {children}
    </Link>
  );
};

export default Card;
