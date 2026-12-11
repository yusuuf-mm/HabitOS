import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HabitOSLogo } from "@/components/HabitOSLogo";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-card">
          <HabitOSLogo className="h-6 w-6 text-accent" />
        </div>
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">404</p>
        <h1 className="font-display mt-2 text-4xl text-foreground">
          That page isn&apos;t in this schedule.
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The route <span className="font-mono text-foreground">{location.pathname}</span> could not be found.
        </p>
        <Button asChild className="mt-6 rounded-full px-6">
          <Link to="/" className="inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Return to HabitOS
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
