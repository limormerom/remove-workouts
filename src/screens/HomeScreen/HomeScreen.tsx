import React, { useEffect } from "react";
import { BrandHeader } from "@components/BrandHeader";
import type { WorkoutClass } from "@/models";
import DaySection from "./components/DaySection";
import { getClassesByDate } from "./utils/classesByDate";

interface Props {
  classes: WorkoutClass[];
}

const HomeScreen: React.FC<Props> = ({ classes }) => {
  useEffect(() => {
    document.title = "RE MOVE – Workouts";
  }, []);

  const isEmpty = classes.length === 0;
  const groups = getClassesByDate(classes);

  return (
    <>
      <BrandHeader />
      <div className="page">
        {isEmpty && <p className="notice">No upcoming classes.</p>}
        {groups.map((group, groupIndex) => (
          <DaySection key={`${groupIndex}:${group.key}`} group={group} />
        ))}
      </div>
    </>
  );
};

export default HomeScreen;
