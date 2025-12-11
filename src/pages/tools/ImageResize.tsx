import { useState, useCallback, useRef, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { FileUploader } from "@/components/FileUploader";
import { Button } from "@/components/ui/button";
import { Download, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { addRecentTool, saveToStorage, getFromStorage, STORAGE_KEYS } from "@/utils/localStorage";

const socialSizes = [
  { name: "Instagram Post", width: 1080, height: 1080, aspect: "1:1" },
  { name: "Instagram Story", width: 1080, height: 1920, aspect: "9:16" },
  { name: "TikTok", width: 1080, height: 1920, aspect: "9:16" },
  { name: "Facebook Post", width: 1200, height: 630, aspect: "1.91:1" },
  { name: "YouTube Thumbnail", width: 1280, height: 720, aspect: "16:9" },
  { name: "Twitter Post", width: 1200, height: 675, aspect: "16:9" },
];

const ImageResize = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const savedSizeName = getFromStorage<string>(STORAGE_KEYS.LAST_RESIZE_SIZE, "Instagram Post");
  const [selectedSize, setSelectedSize] = useState(() => 
    socialSizes.find(s => s.name === savedSizeName) || socialSizes[0]
  );
  const [resizedPreview, setResizedPreview] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    addRecentTool('/tool/image-resize');
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LAST_RESIZE_SIZE, selectedSize.name);
  }, [selectedSize]);

  const handleFileSelect = useCallback((selectedFile: File) => {
    setFile(selectedFile);
    setResizedPreview(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(selectedFile);
  }, []);

  const resizeImage = useCallback(async () => {
    if (!preview) return;

    const img = new Image();
    img.src = preview;

    await new Promise((resolve) => {
      img.onload = resolve;
    });

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = selectedSize.width;
    canvas.height = selectedSize.height;

    // Fill with background
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate fit dimensions
    const scale = Math.min(
      canvas.width / img.width,
      canvas.height / img.height
    );
    const x = (canvas.width - img.width * scale) / 2;
    const y = (canvas.height - img.height * scale) / 2;

    ctx.drawImage(img, x, y, img.width * scale, img.height * scale);

    const dataUrl = canvas.toDataURL("image/png");
    setResizedPreview(dataUrl);
    toast.success("Image resized!");
  }, [preview, selectedSize]);

  const downloadImage = useCallback(() => {
    if (!resizedPreview) return;

    const link = document.createElement("a");
    link.href = resizedPreview;
    link.download = `${selectedSize.name.toLowerCase().replace(" ", "-")}-${file?.name || "image"}.png`;
    link.click();
    toast.success("Image downloaded!");
  }, [resizedPreview, selectedSize, file]);

  const clearAll = useCallback(() => {
    setFile(null);
    setPreview(null);
    setResizedPreview(null);
  }, []);

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
              <ImageIcon className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
              Resize for Social Media
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Instantly resize images for Instagram, TikTok, Facebook, YouTube
              and more.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload & Settings */}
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
              </div>

              {preview && (
                <div className="bg-card rounded-2xl border border-border p-6 animate-fade-in">
                  <h2 className="font-display font-semibold mb-4">
                    Select Size
                  </h2>
                  <div className="grid grid-cols-2 gap-2 mb-4">
                    {socialSizes.map((size) => (
                      <Button
                        key={size.name}
                        variant={selectedSize.name === size.name ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedSize(size)}
                        className="justify-start text-left h-auto py-2"
                      >
                        <div>
                          <div className="font-medium">{size.name}</div>
                          <div className="text-xs opacity-70">
                            {size.width}×{size.height}
                          </div>
                        </div>
                      </Button>
                    ))}
                  </div>
                  <Button onClick={resizeImage} className="w-full" variant="hero">
                    <ImageIcon className="w-4 h-4" />
                    Resize Image
                  </Button>
                </div>
              )}
            </div>

            {/* Result */}
            <div className="bg-card rounded-2xl border border-border p-6 min-h-[400px] flex flex-col">
              <h2 className="font-display font-semibold mb-4">Result</h2>

              {resizedPreview ? (
                <div className="flex-1 flex flex-col animate-scale-in">
                  <div className="flex-1 rounded-xl overflow-hidden bg-secondary mb-4 flex items-center justify-center">
                    <img
                      src={resizedPreview}
                      alt="Resized"
                      className="max-w-full max-h-[300px] object-contain"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground text-center mb-4">
                    {selectedSize.width} × {selectedSize.height}px
                  </p>
                  <Button onClick={downloadImage} className="w-full">
                    <Download className="w-4 h-4" />
                    Download Image
                  </Button>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-center">
                  <div className="text-muted-foreground">
                    <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">
                      Upload an image and select a size to see the result
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </Layout>
  );
};

export default ImageResize;
