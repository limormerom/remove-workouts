import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BackButton } from "@components/BackButton";
import { BrandHeader } from "@components/BrandHeader";
import { Page } from "@components/Page";
import { WORKOUTS_KEY, WORKOUTS_SOURCE_KEY } from "@/api/queryKeys";
import { fetchWorkoutsSource, uploadWorkouts } from "@/api/workoutsApi";
import { getErrorMessage } from "@/utils/errorUtils";
import styles from "./UploadScreen.module.css";

const LOCALE = "he-IL";

const toPrettyJson = (json: unknown): string => JSON.stringify(json, null, 2);

const formatUpdatedAt = (updatedAt?: string | null): string => {
  if (!updatedAt) {
    return "עדיין לא הועלה קובץ, מוצג הקובץ ההתחלתי.";
  }
  const date = new Date(updatedAt).toLocaleString(LOCALE, {
    dateStyle: "short",
    timeStyle: "short",
  });

  return `עודכן לאחרונה: ${date}`;
};

const UploadScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const [text, setText] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "RE MOVE – העלאת אימונים";
    window.scrollTo(0, 0);
  }, []);

  const source = useQuery({
    queryKey: WORKOUTS_SOURCE_KEY,
    queryFn: ({ signal }) => fetchWorkoutsSource(signal),
    refetchOnWindowFocus: false,
  });

  const upload = useMutation({
    mutationFn: uploadWorkouts,
    onSuccess: (response) => {
      queryClient.setQueryData(WORKOUTS_KEY, response);
      queryClient.invalidateQueries({ queryKey: WORKOUTS_SOURCE_KEY });
      setText(null);
    },
  });

  const shownText = text ?? (source.data ? toPrettyJson(source.data.json) : "");
  const isSaving = upload.isPending;
  const error = fileError ?? (upload.error && getErrorMessage(upload.error));
  const savedCount = upload.isSuccess ? upload.data.classes.length : null;

  const handleTextChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value);
    setFileError(null);
    upload.reset();
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    upload.reset();
    try {
      setText(await file.text());
      setFileError(null);
    } catch (readError) {
      setFileError(`לא הצלחנו לקרוא את הקובץ: ${getErrorMessage(readError)}`);
    }
  };

  const handleSave = () => upload.mutate(shownText);

  return (
    <>
      <BrandHeader isCompact />
      <Page>
        <BackButton to="/" />
        <h1 className={styles.title}>העלאת אימונים</h1>
        <p className={styles.hint}>
          בוחרים קובץ JSON או מדביקים את הטקסט, ואז שומרים. השמירה מחליפה את כל
          האימונים, והמסכים הפתוחים יתעדכנו תוך כמה דקות.
        </p>
        <p className={styles.updatedAt}>
          {source.isPending ? "טוען…" : formatUpdatedAt(source.data?.updatedAt)}
        </p>
        <textarea
          className={styles.editor}
          dir="ltr"
          spellCheck={false}
          value={shownText}
          onChange={handleTextChange}
          aria-label="JSON של האימונים"
        />
        {error && <p className={styles.error}>{error}</p>}
        {savedCount !== null && (
          <p className={styles.success}>נשמר. מספר שיעורים: {savedCount}.</p>
        )}
        <div className={styles.actions}>
          <button
            className={styles.saveButton}
            type="button"
            disabled={isSaving || !shownText.trim()}
            onClick={handleSave}
          >
            {isSaving ? "שומר…" : "שמירה"}
          </button>
          <label className={styles.fileButton}>
            בחירת קובץ
            <input
              className={styles.fileInput}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
            />
          </label>
        </div>
      </Page>
    </>
  );
};

export default UploadScreen;
