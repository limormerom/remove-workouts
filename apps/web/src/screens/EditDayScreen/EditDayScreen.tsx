import React, { useEffect } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDayClasses,
  getDayDate,
  replaceDayClasses,
  type RawWorkoutClass,
} from "@remove/shared";
import { BackButton } from "@components/BackButton";
import { BrandHeader } from "@components/BrandHeader";
import { Page } from "@components/Page";
import { Text } from "@components/Text";
import { WORKOUTS_KEY, WORKOUTS_SOURCE_KEY } from "@/api/queryKeys";
import { fetchWorkoutsSource, updateWorkoutsDay } from "@/api/workoutsApi";
import { useDraft } from "@/hooks/useDraft";
import { getDayHeading } from "@/utils/dateUtils";
import { toDraft } from "@/utils/draftUtils";
import { getErrorMessage } from "@/utils/errorUtils";
import DayForm from "./components/DayForm";
import { getClassNames } from "./utils/classNames";
import styles from "./EditDayScreen.module.css";

interface Props {
  isDraft?: boolean;
}

const EditDayScreen: React.FC<Props> = ({ isDraft = false }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { draft, setDraft } = useDraft();
  const { dayId = "" } = useParams();
  const date = getDayDate(dayId);

  useEffect(() => {
    document.title = "RE MOVE – עריכת יום";
    window.scrollTo(0, 0);
  }, [dayId]);

  const source = useQuery({
    queryKey: WORKOUTS_SOURCE_KEY,
    queryFn: ({ signal }) => fetchWorkoutsSource(signal),
    enabled: !isDraft,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  if (!date || (isDraft && !draft)) {
    return <Navigate to="/upload" replace />;
  }

  const saveToDraft = (classes: RawWorkoutClass[]) =>
    setDraft(toDraft(replaceDayClasses(draft?.json, dayId, classes)));

  const saveToServer = async (classes: RawWorkoutClass[]) => {
    const response = await updateWorkoutsDay(dayId, classes);
    queryClient.setQueryData(WORKOUTS_KEY, response);
    queryClient.invalidateQueries({ queryKey: WORKOUTS_SOURCE_KEY });
  };

  const handleSave = async (classes: RawWorkoutClass[]) => {
    if (isDraft) {
      saveToDraft(classes);
    } else {
      await saveToServer(classes);
    }
    navigate("/upload");
  };

  const renderForm = (json: unknown) => (
    <DayForm
      key={dayId}
      initialClasses={getDayClasses(json, dayId)}
      classNames={getClassNames(json)}
      onSave={handleSave}
    />
  );

  const renderBody = () => {
    if (isDraft) {
      return renderForm(draft?.json);
    }
    if (!source.isFetchedAfterMount) {
      return <Text color="muted">טוען…</Text>;
    }
    if (source.error) {
      return <Text color="error">{getErrorMessage(source.error)}</Text>;
    }

    return renderForm(source.data?.json);
  };

  return (
    <>
      <BrandHeader isCompact />
      <Page className={styles.page}>
        <header className={styles.header}>
          <BackButton to="/upload" isPinned />
          <div className={styles.heading}>
            <h1 className={styles.title}>{getDayHeading(date)}</h1>
            <Text color="muted">
              {isDraft
                ? "השינויים נשמרים בקובץ שהועלה, ועולים לאוויר רק אחרי פרסום."
                : "השמירה מפרסמת את היום הזה מיד."}
            </Text>
          </div>
        </header>
        {renderBody()}
      </Page>
    </>
  );
};

export default EditDayScreen;
