import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Tools from "./pages/Tools";
import CompressImage from "./pages/tools/CompressImage";
import ImageResize from "./pages/tools/ImageResize";
import RemoveBg from "./pages/tools/RemoveBg";
import ScreenshotPdf from "./pages/tools/ScreenshotPdf";
import ImageWatermark from "./pages/tools/ImageWatermark";
import ColorPalette from "./pages/tools/ColorPalette";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/tools" element={<Tools />} />
          <Route path="/tool/compress" element={<CompressImage />} />
          <Route path="/tool/image-resize" element={<ImageResize />} />
          <Route path="/tool/remove-bg" element={<RemoveBg />} />
          <Route path="/tool/screenshot-pdf" element={<ScreenshotPdf />} />
          <Route path="/tool/watermark" element={<ImageWatermark />} />
          <Route path="/tool/color-palette" element={<ColorPalette />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
