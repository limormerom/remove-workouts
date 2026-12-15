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
      onLoadError(`לא הצלחנו לקרוא את הקובץ: ${getErrorMessage(readError)}`);
    }
  };

  return (
    <>
      <BrandHeader />
      <Page>
        <Notice>
          <p>
            הדפדפן חסם את הטעינה האוטומטית של <code>workouts.json</code> (זה
            קורה כשפותחים את הדף ישירות מקובץ).
          </p>
          <p>
            אפשר לבחור את הקובץ למטה, או להריץ <code>npm run dev</code> בתיקייה
            הזו ולפתוח את <code>http://localhost:8765</code>.
          </p>
          {hasError && <p className={styles.error}>{error}</p>}
          <label className={styles.pickButton}>
            בחירת <bdi>workouts.json</bdi>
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
