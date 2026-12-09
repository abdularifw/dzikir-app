import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

export function LoadingState({ label = "Memuat data...", className }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-3 py-12 text-center", className)}
    >
      <Loader2 className="text-primary h-7 w-7 animate-spin" aria-hidden="true" />
      <p className="text-muted-foreground text-sm font-medium">{label}</p>
    </div>
  );
}
