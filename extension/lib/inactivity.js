export const DEFAULT_INACTIVITY_HOURS = 720;

export function toMilliseconds(hours) {
  if (!Number.isInteger(hours) || hours < 1 || hours > 8760) return null;
  return hours * 60 * 60 * 1000;
}

export function getUnknownActivityReason(tab, now = Date.now()) {
  const lastAccessedMs = tab?.lastAccessedMs;
  if (typeof lastAccessedMs !== "number" || !Number.isFinite(lastAccessedMs)) {
    return "La última activación no está disponible.";
  }
  if (lastAccessedMs <= 0 || lastAccessedMs > now) {
    return "La última activación no está disponible.";
  }
  return null;
}

export function classifyInactiveTabs(tabs, inactivityHours, now = Date.now()) {
  const periodMs = toMilliseconds(inactivityHours);
  if (periodMs === null) return [];
  return (tabs || []).filter((tab) => {
    if (getUnknownActivityReason(tab, now) !== null) return false;
    return now - tab.lastAccessedMs >= periodMs;
  });
}
