import { useState, useRef, useEffect, useCallback } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { FileUploader } from "@/components/FileUploader";
import { Eraser, Download, Undo2, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { addRecentTool } from "@/utils/localStorage";

interface Stroke {
  points: { x: number; y: number }[];
  brushSize: number;
}

const RemoveBg = () => {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [brushSize, setBrushSize] = useState(30);
  const [zoom, setZoom] = useState(1);
  const [isDrawing, setIsDrawing] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<{ x: number; y: number }[]>([]);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    addRecentTool('/tool/remove-bg');
  }, []);

  const handleFileSelect = (file: File) => {
    const img = new Image();
    img.onload = () => {
      setImage(img);
      setStrokes([]);
      setZoom(1);
      toast.success("Image loaded! Use the eraser to remove background.");
    };
    img.src = URL.createObjectURL(file);
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!canvas || !maskCanvas || !image) return;

    const ctx = canvas.getContext('2d');
    const maskCtx = maskCanvas.getContext('2d');
    if (!ctx || !maskCtx) return;

    // Set canvas size
    canvas.width = image.width;
    canvas.height = image.height;
    maskCanvas.width = image.width;
    maskCanvas.height = image.height;

    // Draw checkered background for transparency
    const tileSize = 10;
    for (let x = 0; x < canvas.width; x += tileSize) {
      for (let y = 0; y < canvas.height; y += tileSize) {
        ctx.fillStyle = ((x + y) / tileSize) % 2 === 0 ? '#ffffff' : '#e0e0e0';
        ctx.fillRect(x, y, tileSize, tileSize);
      }
    }

    // Draw image
    ctx.drawImage(image, 0, 0);

    // Create mask
    maskCtx.fillStyle = 'white';
    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);

    // Draw all strokes on mask
    maskCtx.globalCompositeOperation = 'destination-out';
    strokes.forEach(stroke => {
      if (stroke.points.length < 2) return;
      maskCtx.lineWidth = stroke.brushSize;
      maskCtx.lineCap = 'round';
      maskCtx.lineJoin = 'round';
      maskCtx.beginPath();
      maskCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
      stroke.points.forEach(point => {
        maskCtx.lineTo(point.x, point.y);
      });
      maskCtx.stroke();
    });

    // Apply mask to canvas
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const maskData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    
    for (let i = 0; i < imageData.data.length; i += 4) {
      if (maskData.data[i] === 0) {
        // Show checkered pattern for erased areas
        const x = (i / 4) % canvas.width;
        const y = Math.floor((i / 4) / canvas.width);
        const isTile1 = (Math.floor(x / tileSize) + Math.floor(y / tileSize)) % 2 === 0;
        imageData.data[i] = isTile1 ? 255 : 224;
        imageData.data[i + 1] = isTile1 ? 255 : 224;
        imageData.data[i + 2] = isTile1 ? 255 : 224;
        imageData.data[i + 3] = 255;
      }
    }
    
    ctx.putImageData(imageData, 0, 0);
  }, [image, strokes]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const coords = getCanvasCoordinates(e);
    setCurrentStroke([coords]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const coords = getCanvasCoordinates(e);
    setCurrentStroke(prev => [...prev, coords]);
    
    // Live preview
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && currentStroke.length > 0) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(currentStroke[currentStroke.length - 1].x, currentStroke[currentStroke.length - 1].y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const handleMouseUp = () => {
    if (currentStroke.length > 0) {
      setStrokes(prev => [...prev, { points: currentStroke, brushSize }]);
      setCurrentStroke([]);
    }
    setIsDrawing(false);
  };

  const handleUndo = () => {
    if (strokes.length > 0) {
      setStrokes(prev => prev.slice(0, -1));
      toast.success("Undo successful!");
    }
  };

  const handleReset = () => {
    setStrokes([]);
    toast.success("Canvas reset!");
  };

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.25, 0.25));

  const handleDownload = () => {
    if (!image) return;
    
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = image.width;
    exportCanvas.height = image.height;
    const ctx = exportCanvas.getContext('2d');
    if (!ctx) return;

    // Draw original image
    ctx.drawImage(image, 0, 0);

    // Apply mask for transparency
    const imageData = ctx.getImageData(0, 0, exportCanvas.width, exportCanvas.height);
    
    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = image.width;
    maskCanvas.height = image.height;
    const maskCtx = maskCanvas.getContext('2d');
    if (!maskCtx) return;

    maskCtx.fillStyle = 'white';
    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
    maskCtx.globalCompositeOperation = 'destination-out';
    
    strokes.forEach(stroke => {
      if (stroke.points.length < 2) return;
      maskCtx.lineWidth = stroke.brushSize;
      maskCtx.lineCap = 'round';
      maskCtx.lineJoin = 'round';
      maskCtx.beginPath();
      maskCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
      stroke.points.forEach(point => {
        maskCtx.lineTo(point.x, point.y);
      });
      maskCtx.stroke();
    });

    const maskData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
    
    for (let i = 0; i < imageData.data.length; i += 4) {
      if (maskData.data[i] === 0) {
        imageData.data[i + 3] = 0; // Set alpha to 0
      }
    }
    
    ctx.putImageData(imageData, 0, 0);

    exportCanvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'background-removed.png';
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Image downloaded!");
      }
    }, 'image/png');
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center mx-auto mb-4">
              <Eraser className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">
              Remove Background
            </h1>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Manually erase backgrounds with precision. Use the brush to remove unwanted areas.
            </p>
          </div>

          {!image ? (
            <FileUploader onFileSelect={handleFileSelect} accept="image/*" />
          ) : (
            <div className="space-y-6">
              {/* Controls */}
              <div className="bg-card rounded-2xl border border-border p-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-sm text-muted-foreground mb-2 block">
                      Brush Size: {brushSize}px
                    </label>
                    <Slider
                      value={[brushSize]}
                      onValueChange={([v]) => setBrushSize(v)}
                      min={5}
                      max={100}
                      step={1}
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={handleZoomOut}>
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-muted-foreground w-16 text-center">
                      {Math.round(zoom * 100)}%
                    </span>
                    <Button variant="outline" size="icon" onClick={handleZoomIn}>
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                  </div>

                  <Button variant="outline" onClick={handleUndo} disabled={strokes.length === 0}>
                    <Undo2 className="w-4 h-4 mr-2" />
                    Undo
                  </Button>
                  
                  <Button variant="outline" onClick={handleReset}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                  </Button>

                  <Button variant="glow" onClick={handleDownload}>
                    <Download className="w-4 h-4 mr-2" />
                    Download PNG
                  </Button>
                </div>
              </div>

              {/* Canvas */}
              <div 
                ref={containerRef}
                className="bg-card rounded-2xl border border-border p-4 overflow-auto"
                style={{ maxHeight: '70vh' }}
              >
                <div 
                  className="flex items-center justify-center"
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center', transition: 'transform 0.2s' }}
                >
                  <canvas
                    ref={canvasRef}
                    className="cursor-crosshair max-w-full rounded-lg"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  />
                  <canvas ref={maskCanvasRef} className="hidden" />
                </div>
              </div>

              <Button
                variant="outline"
                onClick={() => {
                  setImage(null);
                  setStrokes([]);
                }}
                className="w-full"
              >
                Upload New Image
              </Button>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default RemoveBg;
