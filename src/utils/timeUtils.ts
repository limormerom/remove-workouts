const TIME_PATTERN = /^(\d+):([0-5]\d)$/;
const MS_IN_SECOND = 1000;
const SECONDS_IN_MINUTE = 60;
const MS_IN_MINUTE = MS_IN_SECOND * SECONDS_IN_MINUTE;

export const parseTime = (text: string): number => {
  const match = TIME_PATTERN.exec(text.trim());
  if (!match) {
    throw new Error(`זמן לא תקין "${text}" (יש לכתוב m:ss, למשל 2:30)`);
  }
  const [, minutes, seconds] = match;

  return (Number(minutes) * SECONDS_IN_MINUTE + Number(seconds)) * MS_IN_SECOND;
};

export const formatTime = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.ceil(ms / MS_IN_SECOND));
  const minutes = Math.floor(totalSeconds / SECONDS_IN_MINUTE);
  const seconds = String(totalSeconds % SECONDS_IN_MINUTE).padStart(2, "0");

  return `${minutes}:${seconds}`;
};

export const formatShortTime = (ms: number, secondsUnit = "שנ׳"): string => {
  if (ms < MS_IN_MINUTE) {
    return `${ms / MS_IN_SECOND} ${secondsUnit}`;
  }

  return formatTime(ms);
};
