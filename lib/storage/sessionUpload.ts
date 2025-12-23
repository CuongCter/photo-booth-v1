import { uploadMultipleImages, uploadFinalImage } from "./upload";
import {
  updateSessionImages,
  updateSessionFinalImage,
  createSession,
} from "@/lib/firestore/sessions";

/**
 * Upload captured images và update session
 * @param images - Array of File/Blob hoặc data URLs
 * @param sessionId - Session ID (nếu chưa có thì tạo mới)
 * @param onProgress - Progress callback
 * @returns Session ID và array of image URLs
 */
export async function uploadSessionImages(
  images: (File | Blob | string)[],
  sessionId?: string,
  onProgress?: (progress: number) => void
): Promise<{ sessionId: string; imageUrls: string[] }> {
  // Tạo session mới nếu chưa có
  let currentSessionId = sessionId;
  if (!currentSessionId) {
    currentSessionId = await createSession({
      status: "capturing",
    });
  }

  // Convert data URLs to Blobs nếu cần
  const blobs: Blob[] = await Promise.all(
    images.map(async (image) => {
      if (typeof image === "string") {
        // Data URL
        const response = await fetch(image);
        return await response.blob();
      }
      return image;
    })
  );

  // Upload images
  const imageUrls = await uploadMultipleImages(
    blobs,
    currentSessionId,
    onProgress
  );

  // Update session với image URLs
  await updateSessionImages(currentSessionId, imageUrls);

  return {
    sessionId: currentSessionId,
    imageUrls,
  };
}

/**
 * Upload final rendered image và update session
 * @param finalImageDataUrl - Data URL của final image
 * @param sessionId - Session ID
 * @param onProgress - Progress callback
 * @returns Final image URL
 */
export async function uploadAndUpdateFinalImage(
  finalImageDataUrl: string,
  sessionId: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const finalImageUrl = await uploadFinalImage(finalImageDataUrl, sessionId);
  await updateSessionFinalImage(sessionId, finalImageUrl);
  return finalImageUrl;
}

