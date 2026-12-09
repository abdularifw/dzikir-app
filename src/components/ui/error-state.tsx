import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Terjadi kendala",
  description = "Data tidak dapat dimuat saat ini. Silakan coba lagi.",
  onRetry,
  retryLabel = "Coba Lagi",
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "border-destructive/25 bg-card flex flex-col items-center justify-center rounded-2xl border px-6 py-10 text-center",
        className
      )}
    >
      <div className="bg-destructive/10 text-destructive mb-3 flex h-12 w-12 items-center justify-center rounded-full">
        <AlertCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-foreground text-base font-semibold">{title}</h3>
      <p className="text-muted-foreground mt-1.5 max-w-xs text-sm leading-relaxed">{description}</p>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry} className="mt-4">
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
