import {
  BookOpen,
  Compass,
  Droplets,
  Feather,
  HeartHandshake,
  Landmark,
  Moon,
  Shield,
  Sparkles,
  Sprout,
  Star,
  Sunrise,
  Sunset,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, { icon: LucideIcon; bgClass: string; colorClass: string }> = {
  sunrise: {
    icon: Sunrise,
    bgClass: "bg-amber-100/80 dark:bg-amber-950/50",
    colorClass: "text-amber-600 dark:text-amber-400",
  },
  sunset: {
    icon: Sunset,
    bgClass: "bg-orange-100/80 dark:bg-orange-950/50",
    colorClass: "text-orange-600 dark:text-orange-400",
  },
  landmark: {
    icon: Landmark,
    bgClass: "bg-emerald-100/80 dark:bg-emerald-950/50",
    colorClass: "text-emerald-700 dark:text-emerald-400",
  },
  moon: {
    icon: Moon,
    bgClass: "bg-teal-100/80 dark:bg-teal-950/50",
    colorClass: "text-teal-700 dark:text-teal-400",
  },
  sparkles: { icon: Sparkles, bgClass: "bg-secondary", colorClass: "text-primary" },
  "heart-handshake": { icon: HeartHandshake, bgClass: "bg-secondary", colorClass: "text-primary" },
  star: { icon: Star, bgClass: "bg-gold-soft", colorClass: "text-amber-700 dark:text-gold" },
  shield: {
    icon: Shield,
    bgClass: "bg-emerald-100/80 dark:bg-emerald-950/50",
    colorClass: "text-emerald-700 dark:text-emerald-400",
  },
  sprout: {
    icon: Sprout,
    bgClass: "bg-lime-100/80 dark:bg-lime-950/50",
    colorClass: "text-lime-700 dark:text-lime-400",
  },
  droplets: {
    icon: Droplets,
    bgClass: "bg-sky-100/80 dark:bg-sky-950/50",
    colorClass: "text-sky-700 dark:text-sky-400",
  },
  feather: { icon: Feather, bgClass: "bg-secondary", colorClass: "text-primary" },
  compass: { icon: Compass, bgClass: "bg-gold-soft", colorClass: "text-amber-700 dark:text-gold" },
};

export interface CategoryIconProps {
  name: string;
  className?: string;
}

export function CategoryIcon({ name, className }: CategoryIconProps) {
  const entry = ICON_MAP[name] ?? {
    icon: BookOpen,
    bgClass: "bg-secondary",
    colorClass: "text-primary",
  };
  const Icon = entry.icon;

  return (
    <div
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl",
        entry.bgClass,
        entry.colorClass,
        className
      )}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </div>
  );
}
