import { useState, useEffect, useCallback } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Palette, Copy, Trash2, Heart, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { addRecentTool, saveToStorage, getFromStorage, STORAGE_KEYS } from "@/utils/localStorage";

interface ColorPaletteItem {
  id: string;
  colors: string[];
  name: string;
  createdAt: number;
}

const ColorPalette = () => {
  const [baseColor, setBaseColor] = useState("#3b82f6");
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const [generatedPalette, setGeneratedPalette] = useState<string[]>([]);
  const [savedPalettes, setSavedPalettes] = useState<ColorPaletteItem[]>(() =>
    getFromStorage(STORAGE_KEYS.SAVED_PALETTES, [])
  );
  const [mode, setMode] = useState<"extract" | "generate">("generate");

  useEffect(() => {
    addRecentTool('/tool/color-palette');
  }, []);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.SAVED_PALETTES, savedPalettes);
  }, [savedPalettes]);

  useEffect(() => {
    generatePalette(baseColor);
  }, [baseColor]);

  const hexToHsl = (hex: string): [number, number, number] => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return [0, 0, 0];

    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }

    return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  };

  const hslToHex = (h: number, s: number, l: number): string => {
    s /= 100;
    l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  };

  const generatePalette = (hex: string) => {
    const [h, s, l] = hexToHsl(hex);
    
    // Generate harmonious colors
    const palette = [
      hslToHex(h, s, Math.max(l - 30, 10)),
      hslToHex(h, s, Math.max(l - 15, 20)),
      hex,
      hslToHex(h, s, Math.min(l + 15, 80)),
      hslToHex(h, s, Math.min(l + 30, 90)),
      // Complementary
      hslToHex((h + 180) % 360, s, l),
      // Analogous
      hslToHex((h + 30) % 360, s, l),
      hslToHex((h - 30 + 360) % 360, s, l),
    ];

    setGeneratedPalette(palette);
  };

  const extractColorsFromImage = useCallback((file: File) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Use smaller size for faster processing
      const size = 100;
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(img, 0, 0, size, size);

      const imageData = ctx.getImageData(0, 0, size, size);
      const data = imageData.data;

      // Simple color quantization
      const colorCounts: { [key: string]: number } = {};

      for (let i = 0; i < data.length; i += 4) {
        const r = Math.round(data[i] / 32) * 32;
        const g = Math.round(data[i + 1] / 32) * 32;
        const b = Math.round(data[i + 2] / 32) * 32;
        const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
        colorCounts[hex] = (colorCounts[hex] || 0) + 1;
      }

      // Get top colors
      const sortedColors = Object.entries(colorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([color]) => color);

      setExtractedColors(sortedColors);
      toast.success("Colors extracted from image!");
    };
    img.src = URL.createObjectURL(file);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) extractColorsFromImage(file);
  };

  const copyColor = (color: string, format: 'hex' | 'rgb') => {
    let value = color;
    if (format === 'rgb') {
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      value = `rgb(${r}, ${g}, ${b})`;
    }
    navigator.clipboard.writeText(value);
    toast.success(`Copied ${value}`);
  };

  const savePalette = (colors: string[]) => {
    const newPalette: ColorPaletteItem = {
      id: crypto.randomUUID(),
      colors,
      name: `Palette ${savedPalettes.length + 1}`,
      createdAt: Date.now(),
    };
    setSavedPalettes(prev => [...prev, newPalette]);
    toast.success("Palette saved!");
  };

  const deletePalette = (id: string) => {
    setSavedPalettes(prev => prev.filter(p => p.id !== id));
    toast.success("Palette deleted!");
  };

  const ColorSwatch = ({ color, showActions = true }: { color: string; showActions?: boolean }) => (
    <div className="group relative">
      <div
        className="w-full aspect-square rounded-xl cursor-pointer transition-transform hover:scale-105"
        style={{ backgroundColor: color }}
        onClick={() => copyColor(color, 'hex')}
      />
      {showActions && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded-xl">
          <div className="flex gap-1">
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-white hover:bg-white/20"
              onClick={(e) => { e.stopPropagation(); copyColor(color, 'hex'); }}
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
      <p className="text-xs text-center mt-1 text-muted-foreground font-mono">
        {color.toUpperCase()}
      </p>
    </div>
  );

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center mx-auto mb-4">
              <Palette className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
              Color Palette Generator
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Generate beautiful color palettes from images or create harmonious schemes from a base color.
            </p>
          </div>

          <Tabs value={mode} onValueChange={(v) => setMode(v as "extract" | "generate")}>
            <TabsList className="w-full mb-6">
              <TabsTrigger value="generate" className="flex-1">
                <Palette className="w-4 h-4 mr-2" />
                Generate from Color
              </TabsTrigger>
              <TabsTrigger value="extract" className="flex-1">
                <ImageIcon className="w-4 h-4 mr-2" />
                Extract from Image
              </TabsTrigger>
            </TabsList>

            <TabsContent value="generate" className="space-y-6">
              <div className="bg-card rounded-2xl border border-border p-6">
                <label className="text-sm text-muted-foreground mb-3 block">
                  Select Base Color
                </label>
                <div className="flex gap-4">
                  <input
                    type="color"
                    value={baseColor}
                    onChange={(e) => setBaseColor(e.target.value)}
                    className="w-16 h-16 rounded-xl cursor-pointer"
                  />
                  <div className="flex-1">
                    <Input
                      value={baseColor}
                      onChange={(e) => {
                        if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                          setBaseColor(e.target.value);
                        }
                      }}
                      placeholder="#3b82f6"
                      className="font-mono"
                    />
                    <p className="text-xs text-muted-foreground mt-2">
                      Enter a HEX color code or use the color picker
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-2xl border border-border p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium">Generated Palette</h3>
                  <Button variant="outline" size="sm" onClick={() => savePalette(generatedPalette)}>
                    <Heart className="w-4 h-4 mr-2" />
                    Save Palette
                  </Button>
                </div>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                  {generatedPalette.map((color, i) => (
                    <ColorSwatch key={i} color={color} />
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="extract" className="space-y-6">
              <label className="block">
                <div className="border-2 border-dashed border-border rounded-2xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all">
                  <ImageIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium mb-2">Upload an Image</p>
                  <p className="text-sm text-muted-foreground">
                    Extract dominant colors from any image
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {extractedColors.length > 0 && (
                <div className="bg-card rounded-2xl border border-border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-medium">Extracted Colors</h3>
                    <Button variant="outline" size="sm" onClick={() => savePalette(extractedColors)}>
                      <Heart className="w-4 h-4 mr-2" />
                      Save Palette
                    </Button>
                  </div>
                  <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                    {extractedColors.map((color, i) => (
                      <ColorSwatch key={i} color={color} />
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Saved Palettes */}
          {savedPalettes.length > 0 && (
            <div className="mt-8 bg-card rounded-2xl border border-border p-6">
              <h3 className="font-medium mb-4">Saved Palettes</h3>
              <div className="space-y-4">
                {savedPalettes.map((palette) => (
                  <div
                    key={palette.id}
                    className="flex items-center gap-4 p-3 bg-background rounded-xl border border-border"
                  >
                    <div className="flex gap-1 flex-1">
                      {palette.colors.slice(0, 6).map((color, i) => (
                        <div
                          key={i}
                          className="w-8 h-8 rounded-lg cursor-pointer hover:scale-110 transition-transform"
                          style={{ backgroundColor: color }}
                          onClick={() => copyColor(color, 'hex')}
                          title={color}
                        />
                      ))}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deletePalette(palette.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ColorPalette;
