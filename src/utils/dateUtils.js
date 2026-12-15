const DATE_PATTERN = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const LOCALE = "en-GB";

export const parseDate = (text) => {
  const match = DATE_PATTERN.exec(String(text ?? "").trim());
  if (!match) {
    return null;
  }
  const [, day, month, year] = match;

  return new Date(Number(year), Number(month) - 1, Number(day));
};

export const formatDate = (text) => {
  const date = parseDate(text);
  if (!date) {
    return text || "";
  }
  const weekday = date.toLocaleDateString(LOCALE, { weekday: "short" });

  return `${weekday} · ${text.trim()}`;
};

export const getDayHeading = (text) => {
  const dateText = String(text ?? "").trim();
  const date = parseDate(dateText);
  if (!date) {
    return dateText || "No date";
  }
  const weekday = date.toLocaleDateString(LOCALE, { weekday: "long" });

  return `${weekday} · ${dateText}`;
};

export const getStartOfToday = () => {
  const now = new Date();

  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
};
