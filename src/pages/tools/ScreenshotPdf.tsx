import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { FileImage, Download, Trash2, ArrowUp, ArrowDown, Plus } from "lucide-react";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import { addRecentTool } from "@/utils/localStorage";

interface ImageItem {
  id: string;
  file: File;
  url: string;
  width: number;
  height: number;
}

const ScreenshotPdf = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    addRecentTool('/tool/screenshot-pdf');
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image`);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const newItem: ImageItem = {
          id: crypto.randomUUID(),
          file,
          url: URL.createObjectURL(file),
          width: img.width,
          height: img.height,
        };
        setImages(prev => [...prev, newItem]);
      };
      img.src = URL.createObjectURL(file);
    });

    e.target.value = '';
    toast.success("Images added!");
  };

  const removeImage = (id: string) => {
    setImages(prev => {
      const img = prev.find(i => i.id === id);
      if (img) URL.revokeObjectURL(img.url);
      return prev.filter(i => i.id !== id);
    });
  };

  const moveImage = (id: string, direction: 'up' | 'down') => {
    setImages(prev => {
      const index = prev.findIndex(i => i.id === id);
      if (index === -1) return prev;
      
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;
      
      const newImages = [...prev];
      [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
      return newImages;
    });
  };

  const generatePDF = async () => {
    if (images.length === 0) {
      toast.error("Please add at least one image");
      return;
    }

    setIsGenerating(true);

    try {
      // Calculate PDF dimensions based on widest image
      const maxWidth = Math.max(...images.map(i => i.width));
      const totalHeight = images.reduce((sum, i) => sum + (i.height * maxWidth / i.width), 0);
      
      // Create PDF with custom size (convert pixels to mm, assuming 96 DPI)
      const pxToMm = 0.264583;
      const pdfWidth = maxWidth * pxToMm;
      const pdfHeight = totalHeight * pxToMm;

      const pdf = new jsPDF({
        orientation: pdfWidth > pdfHeight ? 'landscape' : 'portrait',
        unit: 'mm',
        format: [pdfWidth, pdfHeight],
      });

      let yOffset = 0;

      for (const imageItem of images) {
        // Load image
        const img = await loadImage(imageItem.url);
        
        // Create canvas for sharpening
        const canvas = document.createElement('canvas');
        const scaledWidth = maxWidth;
        const scaledHeight = imageItem.height * maxWidth / imageItem.width;
        
        canvas.width = scaledWidth;
        canvas.height = scaledHeight;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;

        // Draw and apply sharpening
        ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
        sharpenImage(ctx, canvas.width, canvas.height);

        // Add to PDF
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        const imgWidthMm = scaledWidth * pxToMm;
        const imgHeightMm = scaledHeight * pxToMm;
        
        pdf.addImage(imgData, 'JPEG', 0, yOffset, imgWidthMm, imgHeightMm);
        yOffset += imgHeightMm;
      }

      pdf.save('screenshots.pdf');
      toast.success("PDF generated successfully!");
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error("Failed to generate PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  };

  const sharpenImage = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const weights = [0, -1, 0, -1, 5, -1, 0, -1, 0]; // Sharpening kernel
    
    const side = Math.round(Math.sqrt(weights.length));
    const halfSide = Math.floor(side / 2);
    
    const output = ctx.createImageData(width, height);
    const dst = output.data;
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const dstOff = (y * width + x) * 4;
        let r = 0, g = 0, b = 0;
        
        for (let cy = 0; cy < side; cy++) {
          for (let cx = 0; cx < side; cx++) {
            const scy = y + cy - halfSide;
            const scx = x + cx - halfSide;
            
            if (scy >= 0 && scy < height && scx >= 0 && scx < width) {
              const srcOff = (scy * width + scx) * 4;
              const wt = weights[cy * side + cx];
              r += data[srcOff] * wt;
              g += data[srcOff + 1] * wt;
              b += data[srcOff + 2] * wt;
            }
          }
        }
        
        dst[dstOff] = Math.min(255, Math.max(0, r));
        dst[dstOff + 1] = Math.min(255, Math.max(0, g));
        dst[dstOff + 2] = Math.min(255, Math.max(0, b));
        dst[dstOff + 3] = data[dstOff + 3];
      }
    }
    
    ctx.putImageData(output, 0, 0);
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
              <FileImage className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
              Screenshot to PDF
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Combine multiple screenshots into a clean, single PDF document with enhanced sharpness.
            </p>
          </div>

          <div className="space-y-6">
            {/* Upload Area */}
            <label className="block">
              <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all">
                <Plus className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">Add Screenshots</p>
                <p className="text-sm text-muted-foreground">
                  Click to upload or drag and drop multiple images
                </p>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </label>

            {/* Image List */}
            {images.length > 0 && (
              <div className="bg-card rounded-2xl border border-border p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{images.length} image(s) added</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      images.forEach(i => URL.revokeObjectURL(i.url));
                      setImages([]);
                    }}
                  >
                    Clear All
                  </Button>
                </div>

                <div className="space-y-3">
                  {images.map((img, index) => (
                    <div
                      key={img.id}
                      className="flex items-center gap-4 p-3 bg-background rounded-xl border border-border"
                    >
                      <img
                        src={img.url}
                        alt={`Screenshot ${index + 1}`}
                        className="w-20 h-14 object-cover rounded-lg"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{img.file.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {img.width} × {img.height}px
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => moveImage(img.id, 'up')}
                          disabled={index === 0}
                        >
                          <ArrowUp className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => moveImage(img.id, 'down')}
                          disabled={index === images.length - 1}
                        >
                          <ArrowDown className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeImage(img.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Generate Button */}
            <Button
              variant="glow"
              size="lg"
              className="w-full"
              onClick={generatePDF}
              disabled={images.length === 0 || isGenerating}
            >
              <Download className="w-5 h-5 mr-2" />
              {isGenerating ? "Generating PDF..." : "Generate PDF"}
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ScreenshotPdf;
