import { describe, it, expect } from "vitest";
import { classifyInactiveTabs, getUnknownActivityReason, toMilliseconds } from "../../extension/lib/inactivity.js";

const now = Date.UTC(2026, 10, 23, 12);
const hour = 60 * 60 * 1000;

describe("clasificación de inactividad", () => {
  it("incluye el umbral exacto y excluye períodos menores", () => {
    expect(classifyInactiveTabs([
      { id: 1, lastAccessedMs: now - 24 * hour },
      { id: 2, lastAccessedMs: now - 24 * hour + 1 }
    ], 24, now).map((tab) => tab.id)).toEqual([1]);
  });
  it("rechaza timestamps inválidos, futuros y desconocidos", () => {
    expect(classifyInactiveTabs([
      { id: 1 }, { id: 2, lastAccessedMs: 0 }, { id: 3, lastAccessedMs: NaN },
      { id: 4, lastAccessedMs: now + hour }, { id: 5, lastAccessedMs: now - 8760 * hour }
    ], 8760, now).map((tab) => tab.id)).toEqual([5]);
  });
  it("valida límites de horas", () => {
    expect(toMilliseconds(1)).toBe(hour);
    expect(toMilliseconds(8760)).toBe(8760 * hour);
    expect(toMilliseconds(0)).toBeNull();
    expect(toMilliseconds(8761)).toBeNull();
  });
  it("explica actividad desconocida sin inventar una fecha", () => {
    expect(getUnknownActivityReason({})).toContain("no está disponible");
    expect(getUnknownActivityReason({ lastAccessedMs: now + hour }, now)).toContain("no está disponible");
  });
  it("consulta hasta 500 elementos sin cambiar el timestamp", () => {
    const tabs = Array.from({ length: 500 }, (_, id) => ({ id, lastAccessedMs: now - hour }));
    expect(classifyInactiveTabs(tabs, 2, now)).toEqual([]);
  });
});
