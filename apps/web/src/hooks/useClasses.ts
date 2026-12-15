import { useOutletContext } from "react-router";
import type { WorkoutClass } from "@/models";

export const useClasses = (): WorkoutClass[] =>
  useOutletContext<WorkoutClass[]>();
