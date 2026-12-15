import React, { useEffect } from "react";
import { Link } from "react-router";
import { BackButton } from "@components/BackButton";
import { BrandHeader } from "@components/BrandHeader";
import { Notice } from "@components/Notice";
import { Page } from "@components/Page";
import { Text } from "@components/Text";
import { useClasses } from "@/hooks/useClasses";
import { isToday } from "@/utils/dateUtils";
import DaySection from "./components/DaySection";
import { getClassesByDate } from "./utils/classesByDate";
import styles from "./HomeScreen.module.css";

interface Props {
  showWeek?: boolean;
}

const HomeScreen: React.FC<Props> = ({ showWeek = false }) => {
  const classes = useClasses();

  useEffect(() => {
    document.title = showWeek ? "RE MOVE – השבוע" : "RE MOVE – האימון של היום";
    window.scrollTo(0, 0);
  }, [showWeek]);

  const allGroups = getClassesByDate(classes);
  const groups = showWeek
    ? allGroups
    : allGroups.filter((group) => isToday(group.key));
  const hasOtherDays = allGroups.length > groups.length;
  const emptyText = showWeek ? "אין שיעורים קרובים." : "אין אימון היום.";

  return (
    <>
      <BrandHeader />
      <Page>
        {showWeek && <BackButton className={styles.back} to="/" />}
        {groups.length === 0 && (
          <Notice as="p">
            <Text>{emptyText}</Text>
          </Notice>
        )}
        {groups.map((group, groupIndex) => (
          <DaySection key={`${groupIndex}:${group.key}`} group={group} />
        ))}
        {!showWeek && hasOtherDays && (
          <Link className={styles.weekButton} to="/week">
            <Text size="md" color="gold" isBold>
              לכל אימוני השבוע
            </Text>
            <div aria-hidden="true">
              <Text size="md" color="gold" isBold>
                ←
              </Text>
            </div>
          </Link>
        )}
        <Link className={styles.uploadButton} to="/upload">
          העלאת אימונים
        </Link>
      </Page>
    </>
  );
};

export default HomeScreen;
