import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { OnboardingStudio } from "@/components/OnboardingStudio";
import { HabitOSLogo } from "@/components/HabitOSLogo";

export default function Onboarding() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card">
            <HabitOSLogo className="h-5 w-5 text-accent motion-safe:animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">Preparing your studio...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <OnboardingStudio userId={user?.id} userName={user?.name} />;
}
