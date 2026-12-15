import { getDayHeading } from "@/utils/dateUtils";
import ClassCard from "@/screens/HomeScreen/components/ClassCard";

const DaySection = ({ group }) => (
  <section className="day">
    <h2 className="day-heading">{getDayHeading(group.key)}</h2>
    <div className="list">
      {group.items.map(({ workoutClass, index }) => (
        <ClassCard key={index} workoutClass={workoutClass} index={index} />
      ))}
    </div>
  </section>
);

export default DaySection;
