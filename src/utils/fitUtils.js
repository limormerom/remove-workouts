const MIN_FONT_SIZE = 10;
const MAX_CLOCK_FONT_SIZE = 1000;
const DEFAULT_MAX_FONT_SIZE = 400;
const FIT_TOLERANCE_PX = 1;
const PORTRAIT_CLOCK_SCREEN_SHARE = 0.3;

const findLargestSize = (isFitting, low, high) => {
  if (high - low <= 1) {
    return low;
  }
  const middle = Math.floor((low + high) / 2);
  if (isFitting(middle)) {
    return findLargestSize(isFitting, middle, high);
  }

  return findLargestSize(isFitting, low, middle);
};

const getOthersHeight = (others) =>
  others.reduce((height, element) => height + element.offsetHeight, 0);

const getAvailableClockHeight = (panel, others) => {
  if (window.matchMedia("(orientation: portrait)").matches) {
    return window.innerHeight * PORTRAIT_CLOCK_SCREEN_SHARE;
  }
  const gap = parseFloat(getComputedStyle(panel).rowGap) || 0;

  return panel.clientHeight - getOthersHeight(others) - gap * others.length;
};

const createClockProbe = (clock, sample) => {
  const probe = clock.cloneNode(false);
  probe.textContent = sample;
  Object.assign(probe.style, {
    position: "absolute",
    visibility: "hidden",
    fontSize: "",
  });

  return probe;
};

export const fitClock = (panel, clock, sample) => {
  const others = [...panel.children].filter((element) => element !== clock);
  const availableHeight = getAvailableClockHeight(panel, others);
  const availableWidth = panel.clientWidth;
  const probe = createClockProbe(clock, sample);
  panel.append(probe);
  const isFitting = (size) => {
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

const getContentBox = (panel) => {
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

export const fitText = (panel, maxSize = DEFAULT_MAX_FONT_SIZE) => {
  const available = getContentBox(panel);
  const content = panel.firstElementChild;
  content.style.flexDirection = "column";
  const isFitting = (size) => {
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
