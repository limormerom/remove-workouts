import { isHTMLElement } from "@/utils/domUtils";

const MIN_FONT_SIZE = 10;
const MAX_CLOCK_FONT_SIZE = 1000;
const DEFAULT_MAX_FONT_SIZE = 400;
const FIT_TOLERANCE_PX = 1;
const PORTRAIT_CLOCK_SCREEN_SHARE = 0.3;

const findLargestSize = (
  isFitting: (size: number) => boolean,
  low: number,
  high: number,
): number => {
  if (high - low <= 1) {
    return low;
  }
  const middle = Math.floor((low + high) / 2);
  if (isFitting(middle)) {
    return findLargestSize(isFitting, middle, high);
  }

  return findLargestSize(isFitting, low, middle);
};

const getOthersHeight = (others: HTMLElement[]): number =>
  others.reduce((height, element) => height + element.offsetHeight, 0);

const getAvailableClockHeight = (
  panel: HTMLElement,
  others: HTMLElement[],
): number => {
  if (window.matchMedia("(orientation: portrait)").matches) {
    return window.innerHeight * PORTRAIT_CLOCK_SCREEN_SHARE;
  }
  const gap = parseFloat(getComputedStyle(panel).rowGap) || 0;

  return panel.clientHeight - getOthersHeight(others) - gap * others.length;
};

const createClockProbe = (clock: HTMLElement, sample: string): HTMLElement => {
  const probe = document.createElement("div");
  probe.className = clock.className;
  probe.textContent = sample;
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";

  return probe;
};

export const fitClock = (
  panel: HTMLElement,
  clock: HTMLElement,
  sample: string,
): void => {
  const others = [...panel.children]
    .filter(isHTMLElement)
    .filter((element) => element !== clock);
  const availableHeight = getAvailableClockHeight(panel, others);
  const availableWidth = panel.clientWidth;
  const probe = createClockProbe(clock, sample);
  panel.append(probe);
  const isFitting = (size: number) => {
    probe.style.fontSize = `${size}px`;

    return (
      probe.scrollWidth <= availableWidth &&
      probe.offsetHeight <= availableHeight
    );
  };
  const size = findLargestSize(isFitting, MIN_FONT_SIZE, MAX_CLOCK_FONT_SIZE);
  probe.remove();
  clock.style.fontSize = `${size}px`;
};

const getContentBox = (panel: HTMLElement) => {
  const style = getComputedStyle(panel);

  return {
    width:
      panel.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight),
    height:
      panel.clientHeight -
      parseFloat(style.paddingTop) -
      parseFloat(style.paddingBottom),
  };
};

export const fitText = (
  panel: HTMLElement,
  maxSize: number = DEFAULT_MAX_FONT_SIZE,
): number => {
  const content = panel.firstElementChild;
  if (!isHTMLElement(content)) {
    return MIN_FONT_SIZE;
  }
  const available = getContentBox(panel);
  content.style.flexDirection = "column";
  const isFitting = (size: number) => {
    content.style.fontSize = `${size}px`;

    return (
      content.scrollWidth <= available.width + FIT_TOLERANCE_PX &&
      content.scrollHeight <= available.height + FIT_TOLERANCE_PX
    );
  };
  const size = findLargestSize(isFitting, MIN_FONT_SIZE, maxSize + 1);
  content.style.fontSize = `${size}px`;

  return size;
};

const MIN_LINE_FONT_SIZE = 8;

export const fitLine = (line: HTMLElement, panel: HTMLElement) => {
  line.style.fontSize = "";
  const cssSize = Math.floor(parseFloat(getComputedStyle(line).fontSize));
  if (line.scrollWidth <= panel.clientWidth || cssSize <= MIN_LINE_FONT_SIZE) {
    return;
  }
  const isFitting = (size: number) => {
    line.style.fontSize = `${size}px`;

    return line.scrollWidth <= panel.clientWidth;
  };
  const size = findLargestSize(isFitting, MIN_LINE_FONT_SIZE, cssSize);
  line.style.fontSize = `${size}px`;
};
