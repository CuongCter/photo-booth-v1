"use client";

import { useState } from "react";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ImageUploaderProps {
  sessionId?: string;
  onUploadComplete?: (sessionId: string, imageUrls: string[]) => void;
  onUploadError?: (error: Error) => void;
  multiple?: boolean;
  accept?: string;
}

/**
 * Component để upload images với progress tracking
 */
export function ImageUploader({
  sessionId,
  onUploadComplete,
  onUploadError,
  multiple = true,
  accept = "image/*",
}: ImageUploaderProps) {
  const { uploadImages, isUploading, uploadProgress, error } = useImageUpload();
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    try {
      const result = await uploadImages(selectedFiles, sessionId);
      onUploadComplete?.(result.sessionId, result.imageUrls);
      setSelectedFiles([]);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Upload failed");
      onUploadError?.(error);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Images</CardTitle>
        <CardDescription>
          Select images to upload to Firebase Storage
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <input
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleFileSelect}
            disabled={isUploading}
            className="w-full"
          />
        </div>

        {selectedFiles.length > 0 && (
          <div className="text-sm text-muted-foreground">
            {selectedFiles.length} file(s) selected
          </div>
        )}

        {isUploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading...</span>
              <span>{Math.round(uploadProgress)}%</span>
            </div>
            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {error && (
          <div className="text-sm text-destructive">
            Error: {error.message}
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={selectedFiles.length === 0 || isUploading}
          className="w-full"
        >
          {isUploading ? "Uploading..." : "Upload Images"}
        </Button>
      </CardContent>
    </Card>
  );
}

