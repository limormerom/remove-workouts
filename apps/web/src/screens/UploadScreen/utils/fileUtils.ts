const JSON_PATTERN = /\.json$/i;
const IMAGE_PATTERN = /\.(jpe?g|png|webp|gif|heic|heif)$/i;

export const MAX_IMAGES = 6;

export const isJsonFile = (file: File): boolean =>
  file.type === "application/json" || JSON_PATTERN.test(file.name);

export const isImageFile = (file: File): boolean =>
  file.type.startsWith("image/") || IMAGE_PATTERN.test(file.name);

export const readJsonFile = async (file: File): Promise<unknown> => {
  const text = await file.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`הקובץ ${file.name} הוא לא JSON תקין.`);
  }
};
