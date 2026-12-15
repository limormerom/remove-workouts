export interface Part {
  label: string;
  title?: string;
  interval?: string;
  total?: string;
  rest?: string;
  options: string[][];
  /** Optional heading per option, e.g. "Upper body" */
  optionTitles: (string | undefined)[];
}
