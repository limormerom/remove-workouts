import React from "react";
import { Text } from "@components/Text";
import styles from "./SourcePicker.module.css";

interface Props {
  onFiles: (files: File[]) => void;
  isDisabled?: boolean;
}

const CameraIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.6l1.3-1.9A1.5 1.5 0 0 1 10.6 3.5h2.8a1.5 1.5 0 0 1 1.2.6L15.9 6h1.6A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z" />
    <circle cx="12" cy="12.5" r="3.5" />
  </svg>
);

const FileIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14 3.5H8A2.5 2.5 0 0 0 5.5 6v12A2.5 2.5 0 0 0 8 20.5h8a2.5 2.5 0 0 0 2.5-2.5V8z" />
    <path d="M14 3.5V8h4.5M12 17v-6M9.5 13.5 12 11l2.5 2.5" />
  </svg>
);

// Two big tiles, easy to tap on an iPad: take a photo of the sheet,
// or pick photos / a JSON file.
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
          <CameraIcon />
        </span>
        <Text size="xl" isBold>
          צילום הדף
        </Text>
        <Text size="sm" color="faint">
          פותח את המצלמה
        </Text>
        <input
          className={styles.input}
          type="file"
          accept="image/*"
          capture="environment"
          disabled={isDisabled}
          onChange={handleChange}
        />
      </label>
      <label className={styles.tile} aria-disabled={isDisabled}>
        <span className={styles.icon}>
          <FileIcon />
        </span>
        <Text size="xl" isBold>
          בחירת קובץ
        </Text>
        <Text size="sm" color="faint">
          תמונות מהגלריה או קובץ JSON
        </Text>
        <input
          className={styles.input}
          type="file"
          accept="image/*,.json,application/json"
          multiple
          disabled={isDisabled}
          onChange={handleChange}
        />
      </label>
    </div>
  );
};

export default SourcePicker;
