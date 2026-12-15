import React from "react";
import { BrandHeader } from "@components/BrandHeader";
import { Notice } from "@components/Notice";
import { Page } from "@components/Page";
import { getErrorMessage } from "@/utils/errorUtils";
import styles from "./FilePickerScreen.module.css";

interface Props {
  error?: string;
  onJsonLoad: (json: unknown) => void;
  onLoadError: (error: string) => void;
}

const FilePickerScreen: React.FC<Props> = ({
  error,
  onJsonLoad,
  onLoadError,
}) => {
  const hasError = Boolean(error);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const text = await file.text();
      onJsonLoad(JSON.parse(text));
    } catch (readError) {
      onLoadError(`Couldn't read that file: ${getErrorMessage(readError)}`);
    }
  };

  return (
    <>
      <BrandHeader />
      <Page>
        <Notice>
          <p>
            The browser blocked loading <code>workouts.json</code> automatically
            (this happens when the page is opened straight from a file).
          </p>
          <p>
            Pick the file below, or run <code>npm run dev</code> in this folder
            and open <code>http://localhost:8765</code>.
          </p>
          {hasError && <p className={styles.error}>{error}</p>}
          <label className={styles.pickButton}>
            Choose workouts.json
            <input
              className={styles.fileInput}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
            />
          </label>
        </Notice>
      </Page>
    </>
  );
};

export default FilePickerScreen;
