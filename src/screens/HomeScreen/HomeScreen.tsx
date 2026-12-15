import React, { useEffect } from "react";
import { Link } from "react-router";
import { BackLink } from "@components/BackLink";
import { BrandHeader } from "@components/BrandHeader";
import { Notice } from "@components/Notice";
import { Page } from "@components/Page";
import type { WorkoutClass } from "@/models";
import { isToday } from "@/utils/dateUtils";
import DaySection from "./components/DaySection";
import { getClassesByDate } from "./utils/classesByDate";
import styles from "./HomeScreen.module.css";

interface Props {
  classes: WorkoutClass[];
  showWeek?: boolean;
}

const HomeScreen: React.FC<Props> = ({ classes, showWeek = false }) => {
  useEffect(() => {
    document.title = showWeek
      ? "RE MOVE – This week"
      : "RE MOVE – Today's workout";
    window.scrollTo(0, 0);
  }, [showWeek]);

  const allGroups = getClassesByDate(classes);
  const groups = showWeek
    ? allGroups
    : allGroups.filter((group) => isToday(group.key));
  const hasOtherDays = allGroups.length > groups.length;
  const emptyText = showWeek ? "No upcoming classes." : "No workout today.";

  return (
    <>
      <BrandHeader />
      <Page>
        {showWeek && <BackLink className={styles.back} to="/" label="Today" />}
        {groups.length === 0 && <Notice as="p">{emptyText}</Notice>}
        {groups.map((group, groupIndex) => (
          <DaySection key={`${groupIndex}:${group.key}`} group={group} />
        ))}
        {!showWeek && hasOtherDays && (
          <Link className={styles.weekButton} to="/week">
            Rest of the week
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </Page>
    </>
  );
};

export default HomeScreen;
