import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { validateWorkouts } from "@remove/shared";
import { BackButton } from "@components/BackButton";
import { BrandHeader } from "@components/BrandHeader";
import { Page } from "@components/Page";
import { Text } from "@components/Text";
import { WORKOUTS_KEY, WORKOUTS_SOURCE_KEY } from "@/api/queryKeys";
import {
  fetchWorkoutsSource,
  scanWorkouts,
  uploadWorkouts,
} from "@/api/workoutsApi";
import type { WorkoutClass } from "@/models";
import { getErrorMessage } from "@/utils/errorUtils";
import SourcePicker from "./components/SourcePicker";
import WeekPreview from "./components/WeekPreview";
import {
  isImageFile,
  isJsonFile,
  MAX_IMAGES,
  readJsonFile,
} from "./utils/fileUtils";
import { toScanImage } from "./utils/imageUtils";
import { getSheetWeekStart } from "./utils/weekUtils";
import styles from "./UploadScreen.module.css";

/** What is about to be published: the workouts JSON and its classes. */
interface Draft {
  json: unknown;
  classes: WorkoutClass[];
}

const LOCALE = "he-IL";

const formatUpdatedAt = (updatedAt?: string | null): string => {
  if (!updatedAt) {
    return "עדיין לא הועלו אימונים.";
  }
  const date = new Date(updatedAt).toLocaleString(LOCALE, {
    dateStyle: "short",
    timeStyle: "short",
  });

  return `עודכן לאחרונה: ${date}`;
};

const toDraft = (json: unknown): Draft => ({
  json,
  classes: validateWorkouts(json),
});

const UploadScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [pickError, setPickError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "RE MOVE – העלאת אימונים";
    window.scrollTo(0, 0);
  }, []);

  const source = useQuery({
    queryKey: WORKOUTS_SOURCE_KEY,
    queryFn: ({ signal }) => fetchWorkoutsSource(signal),
    refetchOnWindowFocus: false,
  });

  const scan = useMutation({
    mutationFn: scanWorkouts,
    onSuccess: (result) => setDraft(result),
  });

  const publish = useMutation({
    mutationFn: uploadWorkouts,
    onSuccess: (response) => {
      queryClient.setQueryData(WORKOUTS_KEY, response);
      queryClient.invalidateQueries({ queryKey: WORKOUTS_SOURCE_KEY });
      setDraft(null);
    },
  });

  const isReading = isPreparing || scan.isPending;
  const error =
    pickError ??
    (scan.error && getErrorMessage(scan.error)) ??
    (publish.error && getErrorMessage(publish.error));

  const startOver = () => {
    setDraft(null);
    setPickError(null);
    scan.reset();
    publish.reset();
  };

  const readImages = async (files: File[]) => {
    if (files.length > MAX_IMAGES) {
      throw new Error(`אפשר עד ${MAX_IMAGES} תמונות בכל פעם.`);
    }
    setIsPreparing(true);
    try {
      const images = await Promise.all(files.map(toScanImage));
      scan.mutate({ images, weekStart: getSheetWeekStart() });
    } finally {
      setIsPreparing(false);
    }
  };

  const handleFiles = async (files: File[]) => {
    startOver();
    const jsonFile = files.find(isJsonFile);
    const imageFiles = files.filter(isImageFile);
    try {
      if (jsonFile) {
        setDraft(toDraft(await readJsonFile(jsonFile)));
      } else if (imageFiles.length > 0) {
        await readImages(imageFiles);
      } else {
        throw new Error("אפשר להעלות תמונה או קובץ JSON.");
      }
    } catch (fileError) {
      setPickError(getErrorMessage(fileError));
    }
  };

  const handlePublish = () => draft && publish.mutate(draft.json);

  const renderBody = () => {
    if (isReading) {
      return (
        <div className={styles.status} role="status">
          <span className={styles.spinner} aria-hidden="true" />
          <Text size="lg" isBold>
            קוראים את הדף…
          </Text>
          <Text size="sm" color="faint">
            זה יכול לקחת עד דקה.
          </Text>
        </div>
      );
    }
    if (publish.isSuccess) {
      return (
        <div className={styles.status} role="status">
          <span className={styles.check} aria-hidden="true">
            ✓
          </span>
          <Text size="xl" isBold>
            פורסם!
          </Text>
          <Text color="muted">
            {publish.data.classes.length} שיעורים. המסכים הפתוחים יתעדכנו תוך
            כמה דקות.
          </Text>
          <div className={styles.actions}>
            <Link className={styles.primaryButton} to="/week">
              לאימוני השבוע
            </Link>
            <button
              className={styles.secondaryButton}
              type="button"
              onClick={startOver}
            >
              העלאה נוספת
            </button>
          </div>
        </div>
      );
    }
    if (draft) {
      return (
        <>
          <div className={styles.previewHeader}>
            <Text size="xxl" isBold>
              תצוגה מקדימה
            </Text>
            <Text color="muted">
              {draft.classes.length} שיעורים. בודקים שהכול נכון, ואז מפרסמים.
              הפרסום מחליף את כל האימונים.
            </Text>
          </div>
          <WeekPreview classes={draft.classes} />
          <div className={styles.actions}>
            <button
              className={styles.primaryButton}
              type="button"
              disabled={publish.isPending}
              onClick={handlePublish}
            >
              {publish.isPending ? "מפרסם…" : "פרסום"}
            </button>
            <button
              className={styles.secondaryButton}
              type="button"
              disabled={publish.isPending}
              onClick={startOver}
            >
              ביטול
            </button>
          </div>
        </>
      );
    }

    return <SourcePicker onFiles={handleFiles} />;
  };

  return (
    <>
      <BrandHeader isCompact />
      <Page>
        <BackButton to="/" />
        <header className={styles.header}>
          <h1 className={styles.title}>העלאת אימונים</h1>
          <Text color="muted">
            מצלמים את דף האימונים או בוחרים קובץ, בודקים את התצוגה המקדימה
            ומפרסמים.
          </Text>
          <Text size="sm" color="faint">
            {source.isPending
              ? "טוען…"
              : formatUpdatedAt(source.data?.updatedAt)}
          </Text>
        </header>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {renderBody()}
      </Page>
    </>
  );
};

export default UploadScreen;
