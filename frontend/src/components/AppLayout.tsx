import { Navigate, Outlet, Link, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  Compass,
  Sparkles,
  CalendarClock,
  History,
  LogOut,
  Menu,
  X,
  SlidersHorizontal,
  Moon,
  Sun,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { HabitOSLogo } from "@/components/HabitOSLogo";
import { HelperOrb } from "@/components/HelperOrb";

const NAV_ITEMS = [
  { path: "/dashboard", label: "Workspace", icon: LayoutGrid },
  { path: "/behaviors", label: "Habits & Priorities", icon: Compass },
  { path: "/schedule", label: "Day View", icon: CalendarClock },
  { path: "/optimization", label: "Solver", icon: Sparkles },
  { path: "/history", label: "History", icon: History },
];

export function AppLayout() {
  const { isAuthenticated, isLoading, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  if (isLoading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-card">
            <HabitOSLogo className="h-5 w-5 text-accent motion-safe:animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">Opening your workspace...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const initial = (user?.name?.trim().charAt(0) || user?.email?.charAt(0) || "U").toUpperCase();

  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to workspace
      </a>

      {/* Unified Floating Workspace Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Brand */}
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 rounded-xl py-1 pr-2 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/12 text-accent ring-1 ring-accent/25">
              <HabitOSLogo className="h-4.5 w-4.5" />
            </span>
            <span className="font-semibold tracking-tight text-foreground">HabitOS</span>
          </Link>

          {/* Desktop Pill Navigation */}
          <nav
            aria-label="Primary workspace navigation"
            className="hidden items-center gap-1 rounded-full border border-border bg-secondary/80 p-1 lg:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "motion-item tactile-press flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <item.icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right User & Quick Actions */}
          <div className="hidden items-center gap-2 lg:flex">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="tactile-press h-8 w-8 rounded-full border-border bg-card text-muted-foreground hover:text-foreground"
            >
              {theme === "dark" ? (
                <Sun className="h-3.5 w-3.5 text-warm" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </Button>

            <Link
              to="/onboarding"
              className="tactile-press inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground hover:border-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              title="Guided setup for priorities and habits"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-accent" />
              <span>Shape rhythm</span>
            </Link>

            <div className="flex items-center gap-2.5 pl-2">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-secondary text-xs font-semibold text-foreground"
                title={user?.email}
              >
                {initial}
              </div>
              <div className="hidden max-w-[130px] xl:block">
                <p className="truncate text-xs font-medium text-foreground">
                  {user?.name || "Workspace"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                aria-label="Sign out"
                title="Sign out"
                className="h-8 w-8 rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Mobile Menu Trigger */}
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 rounded-full lg:hidden"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      {mobileMenuOpen && (
        <div className="motion-panel-enter fixed inset-x-0 bottom-0 top-16 z-40 flex flex-col justify-between bg-background/95 p-5 backdrop-blur-md lg:hidden">
          <nav id="mobile-navigation" aria-label="Mobile navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "motion-item flex min-h-[44px] items-center gap-3 rounded-xl px-4 py-3 text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-accent/10 text-accent ring-1 ring-accent/20"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <Link
              to="/onboarding"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center gap-3 rounded-xl px-4 py-3 text-base font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <SlidersHorizontal className="h-5 w-5 text-accent" />
              <span>Shape rhythm</span>
            </Link>
          </nav>

          <div className="space-y-3 border-t border-border pt-4">
            <div className="flex items-center gap-3 px-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-secondary text-sm font-semibold">
                {initial}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{user?.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={toggleTheme}
              className="min-h-[44px] w-full justify-start gap-3 rounded-xl"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-warm" /> : <Moon className="h-4 w-4" />}
              {theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            </Button>
            <Button
              variant="outline"
              onClick={logout}
              className="min-h-[44px] w-full justify-start gap-3 rounded-xl"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="workspace-main" className="min-w-0 flex-1">
        <div
          key={location.pathname}
          className={cn(
            "motion-route-enter pb-24",
            location.pathname === "/dashboard" ? "page-content-wide" : "page-content",
          )}
        >
          <Outlet />
        </div>
      </main>

      {location.pathname !== "/dashboard" && (
        <HelperOrb
          onChanged={() => window.dispatchEvent(new Event("habitos:workspace-refresh"))}
        />
      )}
    </div>
  );
}
