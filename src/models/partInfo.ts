export interface UntimedPartInfo {
  isUntimed: true;
  options: string[][];
}

export interface TimedPartInfo {
  isUntimed: false;
  options: string[][];
  interval: number;
  total: number;
  rounds: number;
  rest: number;
  work: number;
  intervalText: string;
  totalText: string;
}

export type PartInfo = UntimedPartInfo | TimedPartInfo;
