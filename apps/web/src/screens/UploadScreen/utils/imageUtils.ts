import type { ScanImage } from "@/api/workoutsApi";

// Photos from an iPad camera are large (and often HEIC). Drawing them on a
// canvas turns them into a JPEG small enough to send, still sharp enough to read.
const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.85;
const DATA_URL_PREFIX = /^data:[^,]+,/;

const loadImage = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`לא הצלחנו לפתוח את התמונה ${file.name}.`));
    };
    image.src = url;
  });

export const toScanImage = async (file: File): Promise<ScanImage> => {
  const image = await loadImage(file);
  const scale = Math.min(
    1,
    MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("הדפדפן לא מצליח לעבד את התמונה.");
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);

  return {
    mediaType: "image/jpeg",
    data: dataUrl.replace(DATA_URL_PREFIX, ""),
  };
};
