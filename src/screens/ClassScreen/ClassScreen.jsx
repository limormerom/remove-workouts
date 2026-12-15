import { useEffect, useRef } from "react";
import { BrandHeader } from "@components/BrandHeader";
import { ClassName } from "@components/ClassName";
import PartCard from "./components/PartCard";
import When from "./components/When";
import { useFitPartsText } from "./hooks/useFitPartsText";

const ClassScreen = ({ workoutClass, classIndex }) => {
  const gridRef = useRef(null);

  useEffect(() => {
    document.title = `RE MOVE – ${workoutClass.name}`;
    window.scrollTo(0, 0);
  }, [workoutClass]);

  useFitPartsText(gridRef, workoutClass);

  return (
    <div className="class-screen">
      <BrandHeader />
      <div className="page class-page">
        <a className="back" href="#/">
          ← All classes
        </a>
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
