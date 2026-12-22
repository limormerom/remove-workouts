export interface PartOptions {
  options: string[][];
  shared: string[];
  /** Heading per option, by index; undefined when none was given */
  titles: (string | undefined)[];
  /** For Time: every row of the exercises gets its own box */
  isSeparate: boolean;
}
