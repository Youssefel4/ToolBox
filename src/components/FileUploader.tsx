import { useCallback, useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number; // in MB
  className?: string;
  preview?: string | null;
  onClear?: () => void;
}

export function FileUploader({
  onFileSelect,
  accept = "image/*",
  maxSize = 10,
  className,
  preview,
  onClear,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      setError(null);

      if (!file.type.startsWith("image/")) {
        setError("Please upload an image file");
        return;
      }

      if (file.size > maxSize * 1024 * 1024) {
        setError(`File size must be less than ${maxSize}MB`);
        return;
      }

      onFileSelect(file);
    },
    [maxSize, onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  if (preview) {
    return (
      <div className={cn("relative rounded-xl overflow-hidden", className)}>
        <img
          src={preview}
          alt="Preview"
          className="w-full h-64 object-contain bg-secondary rounded-xl"
        />
        {onClear && (
          <Button
            variant="destructive"
            size="icon"
            className="absolute top-3 right-3"
            onClick={onClear}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className={className}>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed cursor-pointer transition-all duration-300",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-secondary/50",
          error && "border-destructive"
        )}
      >
        <div className="flex flex-col items-center justify-center py-6 px-4 text-center">
          <div
            className={cn(
              "w-16 h-16 rounded-xl flex items-center justify-center mb-4 transition-colors",
              isDragging ? "bg-primary/20" : "bg-secondary"
            )}
          >
            {isDragging ? (
              <ImageIcon className="w-8 h-8 text-primary" />
            ) : (
              <Upload className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          <p className="text-sm font-medium mb-1">
            {isDragging ? "Drop your image here" : "Drag & drop your image"}
          </p>
          <p className="text-xs text-muted-foreground mb-3">
            or click to browse
          </p>
          <p className="text-xs text-muted-foreground">
            PNG, JPG, WebP up to {maxSize}MB
          </p>
        </div>
        <input
          type="file"
          className="hidden"
          accept={accept}
          onChange={handleChange}
        />
      </label>
      {error && (
        <p className="mt-2 text-sm text-destructive text-center">{error}</p>
      )}
    </div>
  );
}
