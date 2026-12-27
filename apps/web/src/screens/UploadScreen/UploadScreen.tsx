import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { parseWorkouts } from "@remove/shared";
import { BackButton } from "@components/BackButton";
import { BrandHeader } from "@components/BrandHeader";
import { Page } from "@components/Page";
import { Text } from "@components/Text";
import { WORKOUTS_KEY, WORKOUTS_SOURCE_KEY } from "@/api/queryKeys";
import { fetchWorkoutsSource, uploadWorkouts } from "@/api/workoutsApi";
import { useDraft } from "@/hooks/useDraft";
import { toDraft } from "@/utils/draftUtils";
import { getErrorMessage } from "@/utils/errorUtils";
import SourcePicker from "./components/SourcePicker";
import WeekPreview from "./components/WeekPreview";
import { isJsonFile, readJsonFile } from "./utils/fileUtils";
import styles from "./UploadScreen.module.css";

const LOCALE = "he-IL";
const EDIT_PUBLISHED_PATH = "/upload/day";
const EDIT_DRAFT_PATH = "/upload/draft/day";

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

const UploadScreen: React.FC = () => {
  const queryClient = useQueryClient();
  const { draft, setDraft } = useDraft();
  const [pickError, setPickError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "RE MOVE – ניהול אימוני השבוע";
    window.scrollTo(0, 0);
  }, []);

  const source = useQuery({
    queryKey: WORKOUTS_SOURCE_KEY,
    queryFn: ({ signal }) => fetchWorkoutsSource(signal),
    refetchOnWindowFocus: false,
  });

  const publishedClasses = useMemo(
    () => parseWorkouts(source.data?.json) ?? [],
    [source.data?.json],
  );

  const publish = useMutation({
    mutationFn: uploadWorkouts,
    onSuccess: (response, json) => {
      queryClient.setQueryData(WORKOUTS_KEY, response);
      queryClient.setQueryData(WORKOUTS_SOURCE_KEY, {
        json,
        updatedAt: response.updatedAt,
      });
      queryClient.invalidateQueries({ queryKey: WORKOUTS_SOURCE_KEY });
      setDraft(null);
    },
  });

  const requestError = publish.error ?? source.error;
  const error = pickError ?? (requestError && getErrorMessage(requestError));

  const startOver = () => {
    setDraft(null);
    setPickError(null);
    publish.reset();
  };

  const handleFiles = async (files: File[]) => {
    startOver();
    const jsonFile = files.find(isJsonFile);
    try {
      if (!jsonFile) {
        throw new Error("אפשר להעלות רק קובץ JSON.");
      }
      setDraft(toDraft(await readJsonFile(jsonFile)));
    } catch (fileError) {
      setPickError(getErrorMessage(fileError));
    }
  };

  const handlePublish = () => {
    if (draft) {
      publish.mutate(draft.json);
    }
  };

  const renderBody = () => {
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
              {draft.classes.length} שיעורים. לתיקון יום לוחצים על העיפרון
              שלידו, ואז מפרסמים. הפרסום מחליף את כל האימונים.
            </Text>
          </div>
          <WeekPreview classes={draft.classes} editPath={EDIT_DRAFT_PATH} />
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

    return null;
  };

  const getSourceStatus = (): string => {
    if (source.isPending) {
      return "טוען…";
    }
    if (!source.data) {
      return "לא הצלחנו לטעון את האימונים.";
    }

    return formatUpdatedAt(source.data.updatedAt);
  };

  return (
    <>
      <BrandHeader isCompact />
      <Page className={styles.page}>
        <BackButton to="/" isPinned />
        <div className={styles.top}>
          <header className={styles.header}>
            <h1 className={styles.title}>ניהול אימוני השבוע</h1>
            <Text color="muted">
              מעלים קובץ JSON חדש, או עורכים יום מהתוכנית הקיימת.
            </Text>
            <Text size="sm" color="faint">
              {getSourceStatus()}
            </Text>
          </header>
          {!draft && !publish.isSuccess && (
            <SourcePicker onFiles={handleFiles} />
          )}
        </div>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {renderBody()}
        {!draft && publishedClasses.length > 0 && (
          <section className={styles.published}>
            <div className={styles.previewHeader}>
              <Text size="xxl" isBold>
                התוכנית הנוכחית
              </Text>
              <Text color="muted">לעריכת יום לוחצים על העיפרון שלידו.</Text>
            </div>
            <WeekPreview
              classes={publishedClasses}
              editPath={EDIT_PUBLISHED_PATH}
            />
          </section>
        )}
      </Page>
    </>
  );
};

export default UploadScreen;
