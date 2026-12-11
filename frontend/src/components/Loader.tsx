import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { HabitOSLogo } from "@/components/HabitOSLogo";

interface LoaderProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  text?: string;
}

const sizeClasses = {
  sm: "h-4 w-4",
  md: "h-6 w-6",
  lg: "h-8 w-8",
};

export function Loader({ className, size = "md", text }: LoaderProps) {
  return (
    <div className={cn("flex items-center justify-center gap-2.5", className)}>
      <Loader2 className={cn("motion-safe:animate-spin text-accent", sizeClasses[size])} />
      {text && <span className="text-sm text-muted-foreground">{text}</span>}
    </div>
  );
}

export function PageLoader({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex min-h-[360px] flex-col items-center justify-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card">
        <HabitOSLogo className="h-5 w-5 text-accent motion-safe:animate-pulse" />
      </div>
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

export function FullPageLoader({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background/85 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-card">
          <HabitOSLogo className="h-6 w-6 text-accent motion-safe:animate-pulse" />
        </div>
        <p className="text-sm text-muted-foreground">{text}</p>
      </div>
    </div>
  );
}
