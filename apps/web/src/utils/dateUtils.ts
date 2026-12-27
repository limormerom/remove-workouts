const DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const LOCALE = "he-IL";

export const parseDate = (text?: string): Date | null => {
  const match = DATE_PATTERN.exec((text ?? "").trim());
  if (!match) {
    return null;
  }
  const [, day, month, year] = match;

  return new Date(Number(year), Number(month) - 1, Number(day));
};

const formatShortDate = (date: Date): string =>
  `${date.getDate()}.${date.getMonth() + 1}`;

export const formatDate = (text?: string): string => {
  const date = parseDate(text);
  if (!date || !text) {
    return text ?? "";
  }
  const weekday = date.toLocaleDateString(LOCALE, { weekday: "short" });

  return `${weekday} · ${formatShortDate(date)}`;
};

export const getDayHeading = (text: string): string => {
  const dateText = text.trim();
  const date = parseDate(dateText);
  if (!date) {
    return dateText || "ללא תאריך";
  }
  const weekday = date.toLocaleDateString(LOCALE, { weekday: "long" });

  return `${weekday} · ${formatShortDate(date)}`;
};

export const getStartOfToday = (): number => {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
};

export const getStartOfWeek = (startOfDay: number): number => {
  const date = new Date(startOfDay);

  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - date.getDay(),
  ).getTime();
};

export const isToday = (text?: string): boolean =>
  parseDate(text)?.getTime() === getStartOfToday();

export const getDayId = (date: Date): string =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
