import React from "react";
import { Text } from "@components/Text";
import styles from "./TimingField.module.css";

interface Props {
  label: string;
  value: string;
  placeholder?: string;
  onChange?: (value: string) => void;
}

const TimingField: React.FC<Props> = ({
  label,
  value,
  placeholder,
  onChange,
}) => {
  if (!onChange) {
    return (
      <div className={styles.field}>
        <output className={styles.total}>{value}</output>
        <Text size="xs" color="faint">
          {label}
        </Text>
      </div>
    );
  }

  return (
    <label className={styles.field}>
      <input
        className={styles.input}
        type="text"
        dir="ltr"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
      />
      <Text size="xs" color="muted">
        {label}
      </Text>
    </label>
  );
};

export default TimingField;
