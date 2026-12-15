export interface PartOptions {
  options: string[][];
  shared: string[];
  /** Heading per option, by index; undefined when none was given */
  titles: (string | undefined)[];
}
