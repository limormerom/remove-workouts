import type { PartType } from "@/enum";
import type { PartOptions } from "./partOptions";

interface PartTypeInfo {
  type?: PartType;
}

export interface UntimedPartInfo extends PartOptions, PartTypeInfo {
  isUntimed: true;
}

export interface TimedPartInfo extends PartOptions, PartTypeInfo {
  isUntimed: false;
  interval: number;
  total: number;
  rounds: number;
  rest: number;
  hasRestAfterLast: boolean;
  duration: number;
  intervalText: string;
  totalText: string;
  durationText: string;
}

export type PartInfo = UntimedPartInfo | TimedPartInfo;
