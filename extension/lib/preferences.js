import { DEFAULT_INACTIVITY_HOURS } from "./inactivity.js";

export function normalizeHours(value) {
  if (typeof value !== "number" || !Number.isInteger(value)) return null;
  return value >= 1 && value <= 8760 ? value : null;
}

export function convertPeriod(value, unit) {
  if (typeof value !== "string" || value.trim() === "") return null;
  if (unit !== "hours" && unit !== "days") return null;
  if (!/^\d+$/.test(value.trim())) return null;
  const number = Number(value.trim());
  if (!Number.isSafeInteger(number)) return null;
  if (unit === "days" && (number < 1 || number > 365)) return null;
  const hours = unit === "days" ? number * 24 : number;
  return normalizeHours(hours);
}

export async function readInactivityHours(storage = chrome.storage.local) {
  const result = await storage.get("inactivityHours");
  if (!result || typeof result !== "object") {
    throw new Error("No se pudo leer la preferencia de inactividad.");
  }
  if (!Object.prototype.hasOwnProperty.call(result, "inactivityHours")) {
    return DEFAULT_INACTIVITY_HOURS;
  }
  const saved = normalizeHours(result.inactivityHours);
  if (saved === null) {
    throw new Error("La preferencia de inactividad guardada no es válida.");
  }
  return saved;
}

export async function saveInactivityHours(hours, storage = chrome.storage.local) {
  const normalized = normalizeHours(hours);
  if (normalized === null) return { ok: false, reason: "invalid", hours: null };
  try {
    await storage.set({ inactivityHours: normalized });
    return { ok: true, reason: null, hours: normalized };
  } catch (_error) {
    return { ok: false, reason: "storage", hours: null };
  }
}
