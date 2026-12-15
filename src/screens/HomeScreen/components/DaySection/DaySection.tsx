import React from "react";
import { Text } from "@components/Text";
import ClassCard from "@/screens/HomeScreen/components/ClassCard";
import type { DayGroup } from "@/screens/HomeScreen/types";
import { getDayHeading } from "@/utils/dateUtils";
import styles from "./DaySection.module.css";

interface Props {
  group: DayGroup;
}

const DaySection: React.FC<Props> = ({ group }) => (
  <section className={styles.day}>
    <div className={styles.heading}>
      <Text color="gold" isBold>
        {getDayHeading(group.key)}
      </Text>
    </div>
    <div className={styles.list}>
      {group.items.map(({ workoutClass, index }) => (
        <ClassCard key={index} workoutClass={workoutClass} index={index} />
      ))}
    </div>
  </section>
);

export default DaySection;
