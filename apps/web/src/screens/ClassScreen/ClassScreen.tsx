import React, { useEffect, useRef } from "react";
import { Link } from "react-router";
import { BackButton } from "@components/BackButton";
import { BrandHeader } from "@components/BrandHeader";
import { ClassName } from "@components/ClassName";
import { Page } from "@components/Page";
import { Text } from "@components/Text";
import type { WorkoutClass } from "@/models";
import { isToday } from "@/utils/dateUtils";
import { hasTabata } from "@/utils/workoutUtils";
import PartCard from "./components/PartCard";
import When from "./components/When";
import { useFitPartsText } from "./hooks/useFitPartsText";
import styles from "./ClassScreen.module.css";

const IS_TABATA_BUTTON_SHOWN = false;

interface Props {
  workoutClass: WorkoutClass;
}

const ClassScreen: React.FC<Props> = ({ workoutClass }) => {
  const classId = workoutClass.id;
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = `RE MOVE – ${workoutClass.name}`;
    window.scrollTo(0, 0);
  }, [workoutClass]);

  useFitPartsText(gridRef, workoutClass);

  const isTodayClass = isToday(workoutClass.date);
  const backTo = isTodayClass ? "/" : "/week";

  return (
    <div className={styles.classScreen}>
      <BrandHeader isCompact />
      <Page className={styles.classPage}>
        <BackButton className={styles.back} to={backTo} />
        <div className={styles.titleRow}>
          <div className={styles.title}>
            <ClassName workoutClass={workoutClass} />
          </div>
          {IS_TABATA_BUTTON_SHOWN && hasTabata(workoutClass) && (
            <Link
              className={styles.tabataButton}
              to={`/class/${classId}/tabata`}
            >
              <Text isBold>TABATA ›</Text>
            </Link>
          )}
        </div>
        <When workoutClass={workoutClass} />
        <div className={styles.partsGrid} ref={gridRef}>
          {workoutClass.parts.map((part, partIndex) => (
            <PartCard
              key={partIndex}
              part={part}
              partIndex={partIndex}
              workoutClass={workoutClass}
            />
          ))}
        </div>
      </Page>
    </div>
  );
};

export default ClassScreen;
