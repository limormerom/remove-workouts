import React, { useEffect, useRef } from "react";
import { BackLink } from "@components/BackLink";
import { BrandHeader } from "@components/BrandHeader";
import { ClassName } from "@components/ClassName";
import { Page } from "@components/Page";
import type { WorkoutClass } from "@/models";
import { isToday } from "@/utils/dateUtils";
import PartCard from "./components/PartCard";
import When from "./components/When";
import { useFitPartsText } from "./hooks/useFitPartsText";
import styles from "./ClassScreen.module.css";

interface Props {
  workoutClass: WorkoutClass;
  classIndex: number;
}

const ClassScreen: React.FC<Props> = ({ workoutClass, classIndex }) => {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = `RE MOVE – ${workoutClass.name}`;
    window.scrollTo(0, 0);
  }, [workoutClass]);

  useFitPartsText(gridRef, workoutClass);

  const isTodayClass = isToday(workoutClass.date);
  const backTo = isTodayClass ? "/" : "/week";
  const backLabel = isTodayClass ? "Today" : "This week";

  return (
    <div className={styles.classScreen}>
      <BrandHeader isCompact />
      <Page className={styles.classPage}>
        <BackLink className={styles.back} to={backTo} label={backLabel} />
        <h1 className={styles.title}>
          <ClassName workoutClass={workoutClass} />
        </h1>
        <When workoutClass={workoutClass} />
        <div className={styles.partsGrid} ref={gridRef}>
          {workoutClass.parts.map((part, partIndex) => (
            <PartCard
              key={partIndex}
              part={part}
              partIndex={partIndex}
              classIndex={classIndex}
            />
          ))}
        </div>
      </Page>
    </div>
  );
};

export default ClassScreen;
