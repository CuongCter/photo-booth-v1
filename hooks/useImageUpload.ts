import { useState, useCallback } from "react";
import {
  uploadSessionImages,
  uploadAndUpdateFinalImage,
} from "@/lib/storage/sessionUpload";

interface UseImageUploadReturn {
  uploadImages: (
    images: (File | Blob | string)[],
    sessionId?: string
  ) => Promise<{ sessionId: string; imageUrls: string[] }>;
  uploadFinal: (
    finalImageDataUrl: string,
    sessionId: string
  ) => Promise<string>;
  isUploading: boolean;
  uploadProgress: number;
  error: Error | null;
}

/**
 * Hook để upload images với loading và progress tracking
 */
export function useImageUpload(): UseImageUploadReturn {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const uploadImages = useCallback(
    async (
      images: (File | Blob | string)[],
      sessionId?: string
    ): Promise<{ sessionId: string; imageUrls: string[] }> => {
      setIsUploading(true);
      setUploadProgress(0);
      setError(null);

      try {
        const result = await uploadSessionImages(
          images,
          sessionId,
          (progress) => {
            setUploadProgress(progress);
          }
        );
        setIsUploading(false);
        setUploadProgress(100);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Upload failed");
        setError(error);
        setIsUploading(false);
        throw error;
      }
    },
    []
  );

  const uploadFinal = useCallback(
    async (
      finalImageDataUrl: string,
      sessionId: string
    ): Promise<string> => {
      setIsUploading(true);
      setUploadProgress(0);
      setError(null);

      try {
        const result = await uploadAndUpdateFinalImage(
          finalImageDataUrl,
          sessionId,
          (progress) => {
            setUploadProgress(progress);
          }
        );
        setIsUploading(false);
        setUploadProgress(100);
        return result;
      } catch (err) {
        const error = err instanceof Error ? err : new Error("Upload failed");
        setError(error);
        setIsUploading(false);
        throw error;
      }
    },
    []
  );

  return {
    uploadImages,
    uploadFinal,
    isUploading,
    uploadProgress,
    error,
  };
}

