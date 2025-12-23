import {
  ref,
  uploadBytes,
  uploadBytesResumable,
  getDownloadURL,
  UploadResult,
} from "firebase/storage";
import { storage } from "@/lib/firebase/config";

/**
 * Upload image file lên Firebase Storage
 * @param file - File hoặc Blob cần upload
 * @param path - Đường dẫn trong Storage (ví dụ: "sessions/abc123/image1.jpg")
 * @returns URL của file đã upload
 */
export async function uploadImage(
  file: File | Blob,
  path: string
): Promise<string> {
  const storageRef = ref(storage, path);
  const snapshot = await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(snapshot.ref);
  return downloadURL;
}

/**
 * Upload image với progress tracking
 * @param file - File hoặc Blob cần upload
 * @param path - Đường dẫn trong Storage
 * @param onProgress - Callback để track progress (0-100)
 * @returns URL của file đã upload
 */
export async function uploadImageWithProgress(
  file: File | Blob,
  path: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  const storageRef = ref(storage, path);
  const uploadTask = uploadBytesResumable(storageRef, file);

  return new Promise((resolve, reject) => {
    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      },
      (error) => {
        reject(error);
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (error) {
          reject(error);
        }
      }
    );
  });
}

/**
 * Upload multiple images
 * @param files - Array of File hoặc Blob
 * @param sessionId - Session ID để tạo path
 * @param onProgress - Callback để track overall progress
 * @returns Array of download URLs
 */
export async function uploadMultipleImages(
  files: (File | Blob)[],
  sessionId: string,
  onProgress?: (progress: number) => void
): Promise<string[]> {
  const uploadPromises = files.map((file, index) => {
    const path = `sessions/${sessionId}/images/${Date.now()}_${index}.jpg`;
    return uploadImage(file, path);
  });

  // Track progress nếu có callback
  if (onProgress) {
    let completed = 0;
    const total = files.length;

    uploadPromises.forEach((promise) => {
      promise.then(() => {
        completed++;
        onProgress((completed / total) * 100);
      });
    });
  }

  return Promise.all(uploadPromises);
}

/**
 * Upload captured image từ canvas/data URL
 * @param dataUrl - Data URL từ canvas.toDataURL()
 * @param sessionId - Session ID
 * @param imageIndex - Index của image trong session
 * @returns Download URL
 */
export async function uploadImageFromDataUrl(
  dataUrl: string,
  sessionId: string,
  imageIndex: number
): Promise<string> {
  // Convert data URL to Blob
  const response = await fetch(dataUrl);
  const blob = await response.blob();

  const path = `sessions/${sessionId}/images/${Date.now()}_${imageIndex}.jpg`;
  return uploadImage(blob, path);
}

/**
 * Upload final rendered image
 * @param dataUrl - Data URL của final image
 * @param sessionId - Session ID
 * @returns Download URL
 */
export async function uploadFinalImage(
  dataUrl: string,
  sessionId: string
): Promise<string> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();

  const path = `sessions/${sessionId}/final.jpg`;
  return uploadImage(blob, path);
}

