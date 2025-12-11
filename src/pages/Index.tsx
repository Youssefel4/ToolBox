import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { ToolCard } from "@/components/ToolCard";
import { Button } from "@/components/ui/button";
import {
  ImageIcon,
  Eraser,
  FileImage,
  Shrink,
  Stamp,
  Palette,
  Zap,
  Shield,
  Smartphone,
  ArrowRight,
} from "lucide-react";

const tools = [
  {
    title: "Image Resize",
    description:
      "Resize images for Instagram, TikTok, Facebook, YouTube & more.",
    icon: ImageIcon,
    path: "/tool/image-resize",
    color: "primary" as const,
  },
  {
    title: "Remove Background",
    description: "Manually erase backgrounds with precision canvas tools.",
    icon: Eraser,
    path: "/tool/remove-bg",
    color: "accent" as const,
  },
  {
    title: "Screenshot to PDF",
    description: "Combine multiple screenshots into a clean, single PDF.",
    icon: FileImage,
    path: "/tool/screenshot-pdf",
    color: "primary" as const,
  },
  {
    title: "Compress Image",
    description: "Compress images for WhatsApp to 100KB, 200KB or 300KB.",
    icon: Shrink,
    path: "/tool/compress",
    color: "accent" as const,
  },
  {
    title: "Image Watermark",
    description: "Add text or logo watermarks to protect your images.",
    icon: Stamp,
    path: "/tool/watermark",
    color: "primary" as const,
  },
  {
    title: "Color Palette",
    description: "Generate beautiful palettes from images or base colors.",
    icon: Palette,
    path: "/tool/color-palette",
    color: "accent" as const,
  },
];

const features = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "All processing happens in your browser. No waiting for uploads.",
  },
  {
    icon: Shield,
    title: "100% Private",
    description: "Your files never leave your device. Complete privacy guaranteed.",
  },
  {
    icon: Smartphone,
    title: "Works Everywhere",
    description: "Fully responsive. Use on desktop, tablet, or mobile.",
  },
];

const Index = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 gradient-hero" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 py-24 md:py-32 relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-6 animate-fade-in">
              <Zap className="w-4 h-4" />
              <span>100% Free & Client-Side</span>
            </div>

            <h1 className="font-display text-4xl md:text-6xl font-bold mb-6 animate-slide-up">
              Powerful Image Tools,{" "}
              <span className="gradient-text">Right in Your Browser</span>
            </h1>

            <p
              className="text-lg md:text-xl text-muted-foreground mb-8 animate-slide-up"
              style={{ animationDelay: "0.1s" }}
            >
              Resize, compress, convert, and edit images instantly. No uploads,
              no servers, no subscriptions — just free tools that respect your
              privacy.
            </p>

            <div
              className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up"
              style={{ animationDelay: "0.2s" }}
            >
              <Button asChild variant="hero" size="xl">
                <Link to="/tools">
                  Explore Tools
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="xl">
                <Link to="/about">Learn More</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Essential Tools for Every Day
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Six powerful tools designed for speed and simplicity. No learning
              curve, no clutter.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <ToolCard key={tool.path} {...tool} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="text-center p-6 rounded-2xl bg-card border border-border"
              >
                <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground text-sm">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground mb-8">
              No sign-up required. Just pick a tool and start working.
            </p>
            <Button asChild variant="hero" size="xl">
              <Link to="/tools">
                Start Now — It's Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
