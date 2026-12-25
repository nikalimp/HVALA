import { site } from "@/content/site";

declare global {
  interface Window {
    ym?: (...args: unknown[]) => void;
  }
}

export function reachGoal(goal: string, params?: Record<string, string>) {
  if (typeof window === "undefined" || !site.metrikaId || typeof window.ym !== "function") return;
  try {
    window.ym(site.metrikaId, "reachGoal", goal, params);
  } catch {
    // Метрика может быть заблокирована расширением браузера
  }
}
