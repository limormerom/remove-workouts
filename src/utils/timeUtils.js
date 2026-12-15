const TIME_PATTERN = /^(\d+):([0-5]\d)$/;
const MS_IN_SECOND = 1000;
const SECONDS_IN_MINUTE = 60;
const MS_IN_MINUTE = MS_IN_SECOND * SECONDS_IN_MINUTE;

export const parseTime = (text) => {
  const match = TIME_PATTERN.exec(String(text).trim());
  if (!match) {
    throw new Error(`Invalid time "${text}" (use m:ss, e.g. 2:30)`);
  }
  const [, minutes, seconds] = match;

  return (Number(minutes) * SECONDS_IN_MINUTE + Number(seconds)) * MS_IN_SECOND;
};

export const formatTime = (ms) => {
  const totalSeconds = Math.max(0, Math.ceil(ms / MS_IN_SECOND));
  const minutes = Math.floor(totalSeconds / SECONDS_IN_MINUTE);
  const seconds = String(totalSeconds % SECONDS_IN_MINUTE).padStart(2, "0");

  return `${minutes}:${seconds}`;
};

export const formatShortTime = (ms) => {
  if (ms < MS_IN_MINUTE) {
    return `${ms / MS_IN_SECOND} sec`;
  }

  return formatTime(ms);
};
