import React from "react";
import { Text } from "@components/Text";
import styles from "./SourcePicker.module.css";

interface Props {
  onFiles: (files: File[]) => void;
  isDisabled?: boolean;
}

const FileIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14 3.5H8A2.5 2.5 0 0 0 5.5 6v12A2.5 2.5 0 0 0 8 20.5h8a2.5 2.5 0 0 0 2.5-2.5V8z" />
    <path d="M14 3.5V8h4.5M12 17v-6M9.5 13.5 12 11l2.5 2.5" />
  </svg>
);

// One big tile, easy to tap on an iPad: pick the workouts JSON file.
const SourcePicker: React.FC<Props> = ({ onFiles, isDisabled = false }) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    event.target.value = "";
    if (files.length > 0) {
      onFiles(files);
    }
  };

  return (
    <div className={styles.picker}>
      <label className={styles.tile} aria-disabled={isDisabled}>
        <span className={styles.icon}>
          <FileIcon />
        </span>
        <Text size="xl" isBold>
          בחירת קובץ
        </Text>
        <Text size="sm" color="faint">
          קובץ JSON
        </Text>
        <input
          className={styles.input}
          type="file"
          accept=".json,application/json"
          disabled={isDisabled}
          onChange={handleChange}
        />
      </label>
    </div>
  );
};

export default SourcePicker;
