import { useState, useRef, useEffect, useCallback } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { FileUploader } from "@/components/FileUploader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Stamp, Download, Type, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { addRecentTool, saveToStorage, getFromStorage, STORAGE_KEYS } from "@/utils/localStorage";

interface WatermarkSettings {
  text: string;
  fontSize: number;
  opacity: number;
  positionX: number;
  positionY: number;
  color: string;
}

const defaultSettings: WatermarkSettings = {
  text: "© Your Brand",
  fontSize: 32,
  opacity: 50,
  positionX: 50,
  positionY: 90,
  color: "#ffffff",
};

const ImageWatermark = () => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const [watermarkType, setWatermarkType] = useState<"text" | "logo">("text");
  const [settings, setSettings] = useState<WatermarkSettings>(() => 
    getFromStorage(STORAGE_KEYS.WATERMARK_SETTINGS, defaultSettings)
  );
  const [logoSize, setLogoSize] = useState(100);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    addRecentTool('/tool/watermark');
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.WATERMARK_SETTINGS, settings);
  }, [settings]);

  const handleImageSelect = (file: File) => {
    const img = new Image();
    img.onload = () => {
      setImage(img);
      toast.success("Image loaded!");
    };
    img.src = URL.createObjectURL(file);
  };

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const img = new Image();
    img.onload = () => {
      setLogoImage(img);
      toast.success("Logo loaded!");
    };
    img.src = URL.createObjectURL(file);
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = image.width;
    canvas.height = image.height;

    // Draw original image
    ctx.drawImage(image, 0, 0);

    // Apply watermark
    ctx.globalAlpha = settings.opacity / 100;

    const x = (settings.positionX / 100) * canvas.width;
    const y = (settings.positionY / 100) * canvas.height;

    if (watermarkType === "text") {
      ctx.font = `bold ${settings.fontSize}px Arial`;
      ctx.fillStyle = settings.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Add shadow for visibility
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
      
      ctx.fillText(settings.text, x, y);
    } else if (watermarkType === "logo" && logoImage) {
      const aspectRatio = logoImage.width / logoImage.height;
      const logoWidth = logoSize;
      const logoHeight = logoWidth / aspectRatio;
      
      ctx.drawImage(
        logoImage,
        x - logoWidth / 2,
        y - logoHeight / 2,
        logoWidth,
        logoHeight
      );
    }

    ctx.globalAlpha = 1;
  }, [image, logoImage, watermarkType, settings, logoSize]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'watermarked-image.png';
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Image downloaded!");
      }
    }, 'image/png');
  };

  const updateSetting = (key: keyof WatermarkSettings, value: string | number) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
              <Stamp className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
              Image Watermark
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Add text or logo watermarks to protect your images before sharing.
            </p>
          </div>

          {!image ? (
            <FileUploader onFileSelect={handleImageSelect} accept="image/*" />
          ) : (
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Controls */}
              <div className="bg-card rounded-2xl border border-border p-6 space-y-6">
                <Tabs value={watermarkType} onValueChange={(v) => setWatermarkType(v as "text" | "logo")}>
                  <TabsList className="w-full">
                    <TabsTrigger value="text" className="flex-1">
                      <Type className="w-4 h-4 mr-2" />
                      Text
                    </TabsTrigger>
                    <TabsTrigger value="logo" className="flex-1">
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Logo
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="text" className="space-y-4 mt-4">
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        Watermark Text
                      </label>
                      <Input
                        value={settings.text}
                        onChange={(e) => updateSetting('text', e.target.value)}
                        placeholder="Enter watermark text"
                      />
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        Font Size: {settings.fontSize}px
                      </label>
                      <Slider
                        value={[settings.fontSize]}
                        onValueChange={([v]) => updateSetting('fontSize', v)}
                        min={12}
                        max={120}
                      />
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        Text Color
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={settings.color}
                          onChange={(e) => updateSetting('color', e.target.value)}
                          className="w-12 h-10 rounded cursor-pointer"
                        />
                        <Input
                          value={settings.color}
                          onChange={(e) => updateSetting('color', e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="logo" className="space-y-4 mt-4">
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        Upload Logo
                      </label>
                      <label className="block">
                        <div className="border-2 border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:border-primary/50 transition-colors">
                          {logoImage ? (
                            <img
                              src={logoImage.src}
                              alt="Logo"
                              className="max-h-20 mx-auto"
                            />
                          ) : (
                            <p className="text-sm text-muted-foreground">
                              Click to upload logo
                            </p>
                          )}
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoSelect}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        Logo Size: {logoSize}px
                      </label>
                      <Slider
                        value={[logoSize]}
                        onValueChange={([v]) => setLogoSize(v)}
                        min={20}
                        max={400}
                      />
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="space-y-4 pt-4 border-t border-border">
                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Opacity: {settings.opacity}%
                    </label>
                    <Slider
                      value={[settings.opacity]}
                      onValueChange={([v]) => updateSetting('opacity', v)}
                      min={10}
                      max={100}
                    />
                  </div>

                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Horizontal Position: {settings.positionX}%
                    </label>
                    <Slider
                      value={[settings.positionX]}
                      onValueChange={([v]) => updateSetting('positionX', v)}
                      min={0}
                      max={100}
                    />
                  </div>

                  <div>
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Vertical Position: {settings.positionY}%
                    </label>
                    <Slider
                      value={[settings.positionY]}
                      onValueChange={([v]) => updateSetting('positionY', v)}
                      min={0}
                      max={100}
                    />
                  </div>
                </div>

                <Button variant="glow" className="w-full" onClick={handleDownload}>
                  <Download className="w-4 h-4 mr-2" />
                  Download Image
                </Button>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setImage(null);
                    setLogoImage(null);
                  }}
                >
                  Upload New Image
                </Button>
              </div>

              {/* Preview */}
              <div className="lg:col-span-2 bg-card rounded-2xl border border-border p-4 overflow-auto">
                <canvas
                  ref={canvasRef}
                  className="max-w-full h-auto mx-auto rounded-lg"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ImageWatermark;
