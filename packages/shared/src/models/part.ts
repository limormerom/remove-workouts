export interface Part {
  label: string;
  title?: string;
  /** How the part is timed and shown: EMOM, AMRAP, Descending, Swap, For Time */
  type?: string;
  interval?: string;
  total?: string;
  rest?: string;
  options: string[][];
  /** Optional heading per option, e.g. "Upper body" */
  optionTitles: (string | undefined)[];
}
