import React from "react";
import { Text } from "@components/Text";
import ClassCard from "@/screens/HomeScreen/components/ClassCard";
import type { DayGroup } from "@/screens/HomeScreen/types";
import { getDayHeading, isToday } from "@/utils/dateUtils";
import styles from "./DaySection.module.css";

interface Props {
  group: DayGroup;
}

const DaySection: React.FC<Props> = ({ group }) => (
  <section className={styles.day}>
    <div className={styles.heading}>
      <Text color="gold" isBold>
        {isToday(group.key)
          ? `היום · ${getDayHeading(group.key)}`
          : getDayHeading(group.key)}
      </Text>
    </div>
    <div className={styles.list}>
      {group.items.map(({ workoutClass }) => (
        <ClassCard key={workoutClass.id} workoutClass={workoutClass} />
      ))}
    </div>
  </section>
);

export default DaySection;
