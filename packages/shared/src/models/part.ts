export interface Part {
  label: string;
  title?: string;
  type?: string;
  interval?: string;
  total?: string;
  rest?: string;
  options: string[][];
  optionTitles: (string | undefined)[];
}
