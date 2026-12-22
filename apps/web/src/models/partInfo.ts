import type { PartType } from "@/enum";
import type { PartOptions } from "./partOptions";

interface PartTypeInfo {
  /** The part's type, normalized; undefined for the usual timer */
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
  /** Rest after each round */
  rest: number;
  /** EMOM: the last round is followed by a rest too */
  hasRestAfterLast: boolean;
  /** Whole length of the part, rests included */
  duration: number;
  intervalText: string;
  totalText: string;
  durationText: string;
}

export type PartInfo = UntimedPartInfo | TimedPartInfo;
