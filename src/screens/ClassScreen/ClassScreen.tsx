import React, { useEffect, useRef } from "react";
import { Link } from "react-router";
import { BrandHeader } from "@components/BrandHeader";
import { ClassName } from "@components/ClassName";
import type { WorkoutClass } from "@/models";
import { isToday } from "@/utils/dateUtils";
import PartCard from "./components/PartCard";
import When from "./components/When";
import { useFitPartsText } from "./hooks/useFitPartsText";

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

  return (
    <div className="class-screen">
      <BrandHeader />
      <div className="page class-page">
        <Link className="back" to={isTodayClass ? "/" : "/week"}>
          {isTodayClass ? "← Today" : "← This week"}
        </Link>
        <h1 className="class-title">
          <ClassName workoutClass={workoutClass} />
        </h1>
        <When workoutClass={workoutClass} />
        <div className="list parts-grid" ref={gridRef}>
          {workoutClass.parts.map((part, partIndex) => (
            <PartCard
              key={partIndex}
              part={part}
              partIndex={partIndex}
              classIndex={classIndex}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClassScreen;
