import React from "react";
import { Link } from "react-router";
import { Text } from "@components/Text";
import { joinClassNames } from "@/utils/classNameUtils";
import styles from "./BackButton.module.css";

interface Props {
  to: string;
  className?: string;
}

const BACK_TEXT = "חזור";

// The one back button of the app: "חזור →".
// Separate flex items, so in RTL the arrow is on the right and the text on its left.
// The text takes the button's size and color (gold on hover).
const BackButton: React.FC<Props> = ({ to, className }) => (
  <Link className={joinClassNames(styles.back, className)} to={to}>
    <div aria-hidden="true">
      <Text isBold>→</Text>
    </div>
    <Text isBold>{BACK_TEXT}</Text>
  </Link>
);

export default BackButton;
