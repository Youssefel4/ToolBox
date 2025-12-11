import { Link } from "react-router-dom";
import { LucideIcon, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  path: string;
  color?: "primary" | "accent";
  className?: string;
}

export function ToolCard({
  title,
  description,
  icon: Icon,
  path,
  color = "primary",
  className,
}: ToolCardProps) {
  return (
    <Link
      to={path}
      className={cn(
        "group relative block p-6 rounded-2xl bg-card border border-border transition-all duration-300",
        "hover:border-primary/50 hover:card-shadow-hover hover:-translate-y-1",
        className
      )}
    >
      <div
        className={cn(
          "w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110",
          color === "primary" ? "gradient-primary" : "gradient-accent"
        )}
      >
        <Icon className="w-7 h-7 text-primary-foreground" />
      </div>

      <h3 className="font-display font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
        {title}
      </h3>

      <p className="text-muted-foreground text-sm mb-4">{description}</p>

      <div className="flex items-center gap-2 text-primary text-sm font-medium">
        <span>Try Now</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </div>

      {/* Hover glow effect */}
      <div
        className={cn(
          "absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10 blur-xl",
          color === "primary" ? "bg-primary/10" : "bg-accent/10"
        )}
      />
    </Link>
  );
}
