export function markOnboardingSeen(userId?: string | null) {
  if (typeof window === "undefined") return;
  try {
    const key = userId ? `habitos-onboarding-seen:${userId}` : "habitos-onboarding-seen";
    window.localStorage.setItem(key, "1");
  } catch {
    // ignore storage errors
  }
}

export function hasSeenOnboarding(userId?: string | null): boolean {
  if (typeof window === "undefined") return false;
  try {
    const key = userId ? `habitos-onboarding-seen:${userId}` : "habitos-onboarding-seen";
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}
