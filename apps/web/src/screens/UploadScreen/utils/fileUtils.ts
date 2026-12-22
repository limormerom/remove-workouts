const JSON_PATTERN = /\.json$/i;

export const isJsonFile = (file: File): boolean =>
  file.type === "application/json" || JSON_PATTERN.test(file.name);

export const readJsonFile = async (file: File): Promise<unknown> => {
  const text = await file.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`הקובץ ${file.name} הוא לא JSON תקין.`);
  }
};
