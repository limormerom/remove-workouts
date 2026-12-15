import type { PartOptions } from "./partOptions";

export interface UntimedPartInfo extends PartOptions {
  isUntimed: true;
}

export interface TimedPartInfo extends PartOptions {
  isUntimed: false;
  interval: number;
  total: number;
  rounds: number;
  rest: number;
  work: number;
  intervalText: string;
  totalText: string;
}

export type PartInfo = UntimedPartInfo | TimedPartInfo;
