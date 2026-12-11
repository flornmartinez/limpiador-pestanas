import { describe, it, expect } from "vitest";
import { convertPeriod, normalizeHours, readInactivityHours, saveInactivityHours } from "../../extension/lib/preferences.js";

describe("preferencias", () => {
  it("convierte días a horas y conserva los límites", () => {
    expect(convertPeriod("30", "days")).toBe(720);
    expect(convertPeriod("365", "days")).toBe(8760);
    expect(convertPeriod("1", "days")).toBe(24);
  });
  it("rechaza entradas vacías, no numéricas, fraccionarias y fuera de rango", () => {
    expect(convertPeriod("", "hours")).toBeNull();
    expect(convertPeriod("abc", "hours")).toBeNull();
    expect(convertPeriod("1.5", "hours")).toBeNull();
    expect(convertPeriod("8761", "hours")).toBeNull();
    expect(convertPeriod("0", "days")).toBeNull();
    expect(convertPeriod("366", "days")).toBeNull();
    expect(convertPeriod("2", "weeks")).toBeNull();
  });
  it("usa 720 horas por defecto y conserva solo el valor normalizado", async () => {
    const storage = { get: async () => ({}), set: async () => {} };
    expect(await readInactivityHours(storage)).toBe(720);
    expect(normalizeHours(720)).toBe(720);
  });
  it("reporta fallos de lectura y valores persistidos inválidos", async () => {
    await expect(readInactivityHours({
      get: async () => { throw new Error("fallo"); }
    })).rejects.toThrow("fallo");
    await expect(readInactivityHours({
      get: async () => ({ inactivityHours: 0 })
    })).rejects.toThrow("no es válida");
  });
  it("reporta fallos de escritura sin aceptar la nueva preferencia", async () => {
    const write = await saveInactivityHours(720, { set: async () => { throw new Error("fallo"); } });
    expect(write).toEqual({ ok: false, reason: "storage", hours: null });
  });
  it("conserva el período guardado si falla una escritura", async () => {
    const stored = { inactivityHours: 48 };
    const storage = {
      get: async () => ({ ...stored }),
      set: async () => { throw new Error("fallo"); }
    };

    expect(await saveInactivityHours(72, storage)).toMatchObject({ ok: false, reason: "storage" });
    expect(await readInactivityHours(storage)).toBe(48);
  });
});
