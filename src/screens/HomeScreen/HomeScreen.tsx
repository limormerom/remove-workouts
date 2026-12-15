import React, { useEffect } from "react";
import { Link } from "react-router";
import { BrandHeader } from "@components/BrandHeader";
import type { WorkoutClass } from "@/models";
import { isToday } from "@/utils/dateUtils";
import DaySection from "./components/DaySection";
import { getClassesByDate } from "./utils/classesByDate";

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

  return (
    <>
      <BrandHeader />
      <div className="page">
        {showWeek && (
          <Link className="back" to="/">
            ← Today
          </Link>
        )}
        {groups.length === 0 && (
          <p className="notice">
            {showWeek ? "No upcoming classes." : "No workout today."}
          </p>
        )}
        {groups.map((group, groupIndex) => (
          <DaySection key={`${groupIndex}:${group.key}`} group={group} />
        ))}
        {!showWeek && hasOtherDays && (
          <Link className="week-button" to="/week">
            Rest of the week
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </>
  );
};

export default HomeScreen;
