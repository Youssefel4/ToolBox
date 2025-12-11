import { Layout } from "@/components/layout/Layout";
import { ToolCard } from "@/components/ToolCard";
import { ImageIcon, Eraser, FileImage, Shrink, Stamp, Palette } from "lucide-react";

const tools = [
  {
    title: "Image Resize",
    description:
      "Resize images for Instagram, TikTok, Facebook, YouTube & more social media platforms.",
    icon: ImageIcon,
    path: "/tool/image-resize",
    color: "primary" as const,
  },
  {
    title: "Remove Background",
    description:
      "Manually erase backgrounds with precision canvas tools. No AI needed.",
    icon: Eraser,
    path: "/tool/remove-bg",
    color: "accent" as const,
  },
  {
    title: "Screenshot to PDF",
    description:
      "Combine multiple screenshots into a clean, single PDF document.",
    icon: FileImage,
    path: "/tool/screenshot-pdf",
    color: "primary" as const,
  },
  {
    title: "Compress Image",
    description:
      "Compress images for WhatsApp to specific sizes: 100KB, 200KB or 300KB.",
    icon: Shrink,
    path: "/tool/compress",
    color: "accent" as const,
  },
  {
    title: "Image Watermark",
    description:
      "Add text or logo watermarks to protect your images before sharing.",
    icon: Stamp,
    path: "/tool/watermark",
    color: "primary" as const,
  },
  {
    title: "Color Palette",
    description:
      "Generate beautiful color palettes from images or create harmonious schemes.",
    icon: Palette,
    path: "/tool/color-palette",
    color: "accent" as const,
  },
];

const Tools = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
            All Tools
          </h1>
          <p className="text-lg text-muted-foreground">
            Free, fast, and private. All tools run 100% in your browser — no
            uploads required.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {tools.map((tool) => (
            <ToolCard key={tool.path} {...tool} />
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Tools;
