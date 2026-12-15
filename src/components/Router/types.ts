import type { Page } from "@/enum";
import type { Part, TimedPartInfo, WorkoutClass } from "@/models";

export type RouteView =
  | { page: Page.HOME }
  | { page: Page.CLASS; workoutClass: WorkoutClass; classIndex: number }
  | {
      page: Page.PLAYER;
      workoutClass: WorkoutClass;
      classIndex: number;
      partIndex: number;
      part: Part;
      info: TimedPartInfo;
    }
  | { page: Page.ERROR; message: string };

export interface Route {
  kind?: string;
  classIndex?: string;
  sub?: string;
  partIndex?: string;
}
