import { uploadImageFromDataUrl, uploadFinalImage } from "./upload";
import {
  updateSessionImages,
  updateSessionFinalImage,
} from "@/lib/firestore/sessions";

/**
 * Upload image từ canvas element
 * @param canvas - HTMLCanvasElement
 * @param sessionId - Session ID
 * @param imageIndex - Index của image trong session
 * @param quality - JPEG quality (0-1), default 0.9
 * @returns Download URL
 */
export async function uploadCanvasImage(
  canvas: HTMLCanvasElement,
  sessionId: string,
  imageIndex: number,
  quality: number = 0.9
): Promise<string> {
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return uploadImageFromDataUrl(dataUrl, sessionId, imageIndex);
}

/**
 * Upload multiple canvas images
 * @param canvases - Array of HTMLCanvasElement
 * @param sessionId - Session ID
 * @param quality - JPEG quality (0-1)
 * @param onProgress - Progress callback
 * @returns Array of download URLs
 */
export async function uploadMultipleCanvasImages(
  canvases: HTMLCanvasElement[],
  sessionId: string,
  quality: number = 0.9,
  onProgress?: (progress: number) => void
): Promise<string[]> {
  const uploadPromises = canvases.map((canvas, index) =>
    uploadCanvasImage(canvas, sessionId, index, quality)
  );

  if (onProgress) {
    let completed = 0;
    const total = canvases.length;

    uploadPromises.forEach((promise) => {
      promise.then(() => {
        completed++;
        onProgress((completed / total) * 100);
      });
    });
  }

  const imageUrls = await Promise.all(uploadPromises);
  
  // Update session với image URLs
  await updateSessionImages(sessionId, imageUrls);

  return imageUrls;
}

/**
 * Upload final rendered canvas image
 * @param canvas - HTMLCanvasElement của final image
 * @param sessionId - Session ID
 * @param quality - JPEG quality (0-1)
 * @returns Final image URL
 */
export async function uploadFinalCanvasImage(
  canvas: HTMLCanvasElement,
  sessionId: string,
  quality: number = 0.9
): Promise<string> {
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  const finalImageUrl = await uploadFinalImage(dataUrl, sessionId);
  await updateSessionFinalImage(sessionId, finalImageUrl);
  return finalImageUrl;
}

