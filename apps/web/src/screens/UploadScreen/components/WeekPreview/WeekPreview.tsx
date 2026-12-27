import React from "react";
import { Link } from "react-router";
import { Text } from "@components/Text";
import type { WorkoutClass } from "@/models";
import { getDayId } from "@/utils/dateUtils";
import { formatHour } from "@/utils/workoutUtils";
import {
  getFirstExercise,
  getPreviewWeeks,
  getUndatedClasses,
  type PreviewDay,
} from "../../utils/weekUtils";
import styles from "./WeekPreview.module.css";

interface Props {
  classes: WorkoutClass[];
  editPath: string;
}

const LOCALE = "he-IL";
const DAY_WORD = /^יום\s+/;

const EditIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4" />
  </svg>
);

const ClassPreview: React.FC<{ workoutClass: WorkoutClass }> = ({
  workoutClass,
}) => {
  const hour = formatHour(workoutClass);
  const firstExercise = getFirstExercise(workoutClass);

  return (
    <li className={styles.class}>
      {hour && (
        <Text size="sm" color="faint">
          {hour}
        </Text>
      )}
      <Text size="lg" color="gold" isBold>
        {workoutClass.name}
      </Text>
      {firstExercise && (
        <Text size="sm" color="muted">
          {firstExercise}
        </Text>
      )}
    </li>
  );
};

const DayColumn: React.FC<{ day: PreviewDay; editPath: string }> = ({
  day,
  editPath,
}) => {
  const weekday = day.date
    .toLocaleDateString(LOCALE, { weekday: "long" })
    .replace(DAY_WORD, "");
  const dayMonth = `${day.date.getDate()}.${day.date.getMonth() + 1}`;
  const isEmpty = day.classes.length === 0;

  return (
    <section className={styles.day} data-empty={isEmpty || undefined}>
      <header className={styles.dayHeader}>
        <div className={styles.dayName}>
          <Text size="lg" color="gold" isBold>
            {weekday}
          </Text>
          <Text size="sm" color="faint">
            {dayMonth}
          </Text>
        </div>
        <Link
          className={styles.editButton}
          to={`${editPath}/${getDayId(day.date)}`}
          aria-label={`עריכת יום ${weekday} ${dayMonth}`}
          title="עריכה"
        >
          <EditIcon />
        </Link>
      </header>
      {isEmpty ? (
        <span className={styles.rest}>
          <Text size="sm" color="faint">
            אין שיעורים
          </Text>
        </span>
      ) : (
        <ul className={styles.classes}>
          {day.classes.map((workoutClass) => (
            <ClassPreview key={workoutClass.id} workoutClass={workoutClass} />
          ))}
        </ul>
      )}
    </section>
  );
};

const WeekPreview: React.FC<Props> = ({ classes, editPath }) => {
  const weeks = getPreviewWeeks(classes);
  const undated = getUndatedClasses(classes);

  return (
    <div className={styles.preview}>
      {weeks.map((week) => (
        <div key={week.start.getTime()} className={styles.week}>
          {week.days.map((day) => (
            <DayColumn key={day.date.getTime()} day={day} editPath={editPath} />
          ))}
        </div>
      ))}
      {undated.length > 0 && (
        <section className={styles.day}>
          <header className={styles.dayHeader}>
            <Text size="lg" color="error" isBold>
              ללא תאריך
            </Text>
          </header>
          <ul className={styles.classes}>
            {undated.map((workoutClass) => (
              <ClassPreview key={workoutClass.id} workoutClass={workoutClass} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default WeekPreview;
