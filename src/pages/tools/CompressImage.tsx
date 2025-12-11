import { useState, useCallback, useRef, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { FileUploader } from "@/components/FileUploader";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Download, RefreshCw, Shrink } from "lucide-react";
import { toast } from "sonner";
import { addRecentTool, saveToStorage, getFromStorage, STORAGE_KEYS } from "@/utils/localStorage";

const presets = [
  { label: "100 KB", value: 100 },
  { label: "200 KB", value: 200 },
  { label: "300 KB", value: 300 },
];

interface CompressSettings {
  quality: number;
  targetSize: number;
}

const CompressImage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [compressedPreview, setCompressedPreview] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  
  const savedSettings = getFromStorage<CompressSettings>(STORAGE_KEYS.LAST_COMPRESS_SETTINGS, { quality: 80, targetSize: 200 });
  const [quality, setQuality] = useState<number>(savedSettings.quality);
  const [targetSize, setTargetSize] = useState<number>(savedSettings.targetSize);
  const [isCompressing, setIsCompressing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    addRecentTool('/tool/compress');
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LAST_COMPRESS_SETTINGS, { quality, targetSize });
  }, [quality, targetSize]);

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    setOriginalSize(selectedFile.size);
    setCompressedPreview(null);
    setCompressedSize(0);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(selectedFile);
  }, []);

  const compressImage = useCallback(async () => {
    if (!file || !preview) return;

    setIsCompressing(true);

    try {
      const img = new Image();
      img.src = preview;

      await new Promise((resolve) => {
        img.onload = resolve;
      });

      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Calculate dimensions to achieve target size
      let width = img.width;
      let height = img.height;
      const targetBytes = targetSize * 1024;

      // Start with original dimensions and reduce if needed
      let currentQuality = quality / 100;
      let blob: Blob | null = null;

      // Iteratively reduce quality/size to meet target
      for (let attempts = 0; attempts < 10; attempts++) {
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob(
            (b) => resolve(b),
            "image/jpeg",
            currentQuality
          );
        });

        if (blob && blob.size <= targetBytes) {
          break;
        }

        // Reduce dimensions and quality
        if (blob && blob.size > targetBytes * 2) {
          width = Math.floor(width * 0.8);
          height = Math.floor(height * 0.8);
        }
        currentQuality = Math.max(0.1, currentQuality - 0.1);
      }

      if (blob) {
        const compressedUrl = URL.createObjectURL(blob);
        setCompressedPreview(compressedUrl);
        setCompressedSize(blob.size);
        toast.success("Image compressed successfully!");
      }
    } catch (error) {
      toast.error("Failed to compress image");
    } finally {
      setIsCompressing(false);
    }
  }, [file, preview, quality, targetSize]);

  const downloadImage = useCallback(() => {
    if (!compressedPreview) return;

    const link = document.createElement("a");
    link.href = compressedPreview;
    link.download = `compressed-${file?.name || "image"}.jpg`;
    link.click();
    toast.success("Image downloaded!");
  }, [compressedPreview, file]);

  const clearAll = useCallback(() => {
    setFile(null);
    setPreview(null);
    setCompressedPreview(null);
    setOriginalSize(0);
    setCompressedSize(0);
  }, []);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center mx-auto mb-4">
              <Shrink className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
              Compress Image
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Compress images to specific sizes for WhatsApp and other messaging
              apps. Quick and private.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload & Original */}
            <div className="space-y-6">
              <div className="bg-card rounded-2xl border border-border p-6">
                <h2 className="font-display font-semibold mb-4">
                  Upload Image
                </h2>
                <FileUploader
                  onFileSelect={handleFileSelect}
                  preview={preview}
                  onClear={clearAll}
                />
                {originalSize > 0 && (
                  <p className="mt-4 text-sm text-muted-foreground text-center">
                    Original: <span className="text-foreground font-medium">{formatSize(originalSize)}</span>
                  </p>
                )}
              </div>

              {/* Settings */}
              {preview && (
                <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in">
                  <h2 className="font-display font-semibold mb-4">Settings</h2>

                  {/* Target Size Presets */}
                  <div className="mb-6">
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Target Size
                    </label>
                    <div className="flex gap-2">
                      {presets.map((preset) => (
                        <Button
                          key={preset.value}
                          variant={targetSize === preset.value ? "default" : "outline"}
                          size="sm"
                          onClick={() => setTargetSize(preset.value)}
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Quality Slider */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm text-muted-foreground">
                        Quality
                      </label>
                      <span className="text-sm font-medium">{quality}%</span>
                    </div>
                    <Slider
                      value={[quality]}
                      onValueChange={(v) => setQuality(v[0])}
                      min={10}
                      max={100}
                      step={5}
                    />
                  </div>

                  <Button
                    onClick={compressImage}
                    disabled={isCompressing}
                    className="w-full"
                    variant="hero"
                  >
                    {isCompressing ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Compressing...
                      </>
                    ) : (
                      <>
                        <Shrink className="w-4 h-4" />
                        Compress Image
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>

            {/* Result */}
            <div className="space-y-6">
              <div className="bg-card rounded-2xl border border-border p-6 min-h-[400px] flex flex-col">
                <h2 className="font-display font-semibold mb-4">Result</h2>

                {compressedPreview ? (
                  <div className="flex-1 flex flex-col animate-scale-in">
                    <div className="flex-1 rounded-xl overflow-hidden bg-secondary mb-4">
                      <img
                        src={compressedPreview}
                        alt="Compressed"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-secondary rounded-lg p-3 text-center">
                        <p className="text-xs text-muted-foreground mb-1">
                          Compressed Size
                        </p>
                        <p className="font-display font-semibold text-primary">
                          {formatSize(compressedSize)}
                        </p>
                      </div>
                      <div className="bg-secondary rounded-lg p-3 text-center">
                        <p className="text-xs text-muted-foreground mb-1">
                          Reduction
                        </p>
                        <p className="font-display font-semibold text-primary">
                          {originalSize > 0
                            ? `${Math.round((1 - compressedSize / originalSize) * 100)}%`
                            : "0%"}
                        </p>
                      </div>
                    </div>

                    <Button onClick={downloadImage} className="w-full">
                      <Download className="w-4 h-4" />
                      Download Image
                    </Button>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-center">
                    <div className="text-muted-foreground">
                      <Shrink className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">
                        Upload an image and click compress to see the result
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Hidden canvas for processing */}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </Layout>
  );
};

export default CompressImage;
