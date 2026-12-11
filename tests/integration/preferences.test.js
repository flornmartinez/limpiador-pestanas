import { describe, it, expect } from "vitest";
import { readInactivityHours, saveInactivityHours } from "../../extension/lib/preferences.js";
import { createChromeMock } from "../mocks/chrome.js";

describe("persistencia local", () => {
  it("recupera inactivityHours desde almacenamiento compartido tras reiniciar el contexto", async () => {
    const storageData = {};
    const firstContext = createChromeMock({ storageData });
    await saveInactivityHours(720, firstContext.storage.local);

    const restartedContext = createChromeMock({ storageData });
    expect(await readInactivityHours(restartedContext.storage.local)).toBe(720);
  });
  it("aplica cambios locales sin sincronización", async () => {
    const chrome = createChromeMock({ stored: { inactivityHours: 24 } });
    expect(await readInactivityHours(chrome.storage.local)).toBe(24);
  });
});
