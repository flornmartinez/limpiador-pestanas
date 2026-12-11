import { describe, it, expect, vi } from "vitest";
import { createChromeMock } from "../mocks/chrome.js";
import { queryReviewTabs } from "../../extension/lib/tabs.js";
import { classifyInactiveTabs } from "../../extension/lib/inactivity.js";

describe("revisión", () => {
  it("consulta pestañas, conserva metadatos y omite actividad desconocida", async () => {
    const now = Date.now();
    globalThis.chrome = createChromeMock({
      tabs: [
        { id: 1, title: "Antigua", url: "https://a.test", lastAccessed: now - 90000000 },
        { id: 2, title: "", url: null, lastAccessed: undefined },
        { id: 3, title: "Reciente", url: "https://r.test", lastAccessed: now }
      ]
    });
    const tabs = await queryReviewTabs();
    expect(tabs).toHaveLength(3);
    expect(tabs[0].lastAccessedMs).toBe(now - 90000000);
    expect(tabs[0]).not.toHaveProperty("lastAccessed");
    expect(classifyInactiveTabs(tabs, 24, now).map((tab) => tab.id)).toEqual([1]);
  });
  it("mantiene desconocida la actividad de una pestaña restaurada sin timestamp verificable", async () => {
    const now = Date.now();
    globalThis.chrome = createChromeMock({
      tabs: [{ id: 1, title: "Restaurada", url: "https://restored.test" }]
    });

    const tabs = await queryReviewTabs();
    expect(tabs[0].lastAccessedMs).toBeNull();
    expect(classifyInactiveTabs(tabs, 1, now)).toEqual([]);
  });
  it("limita la consulta a 500 pestañas", async () => {
    const tabs = Array.from({ length: 600 }, (_, id) => ({ id, title: `P${id}`, url: `https://t/${id}`, lastAccessed: 1 }));
    globalThis.chrome = createChromeMock({ tabs });
    expect((await queryReviewTabs()).length).toBe(500);
  });
  it("invalida la selección cuando una pestaña se activa", async () => {
    vi.resetModules();
    globalThis.chrome = createChromeMock({
      tabs: [{ id: 1, title: "Antigua", url: "https://a.test", lastAccessed: Date.now() - 2 * 60 * 60 * 1000 }],
      stored: { inactivityHours: 1 }
    });
    document.body.innerHTML = `
      <p id="threshold"></p>
      <p id="status"></p>
      <button id="open-options" type="button">Configurar período</button>
      <section id="review-list"></section>
      <dialog id="close-dialog"><p id="dialog-count"></p><button id="confirm-close"></button></dialog>
    `;
    await import("../../extension/review/review.js");
    await vi.waitFor(() => expect(document.querySelector("#review-list").textContent).toContain("Antigua"));
    const selectButton = [...document.querySelectorAll("#review-list button")]
      .find((button) => button.textContent === "Seleccionar");
    selectButton.click();
    await vi.waitFor(() => expect(document.querySelector("#review-list").textContent).toContain("Deseleccionar"));

    chrome.__emit("tabs.onActivated", { tabId: 1 });
    await vi.waitFor(() => expect(document.querySelector("#review-list").textContent).toContain("Seleccionar"));
    expect(document.querySelector("#review-list").textContent).not.toContain("Deseleccionar");
  });
  it("actualiza una revisión abierta cuando cambia el período guardado", async () => {
    vi.resetModules();
    globalThis.chrome = createChromeMock({
      tabs: [{
        id: 8,
        title: "Antigua",
        url: "https://a.test",
        lastAccessed: Date.now() - 2 * 60 * 60 * 1000
      }],
      stored: { inactivityHours: 1 }
    });
    document.body.innerHTML = `
      <p id="threshold"></p>
      <p id="status"></p>
      <button id="open-options" type="button">Configurar período</button>
      <section id="review-list"></section>
      <dialog id="close-dialog"><p id="dialog-count"></p><button id="confirm-close"></button></dialog>
    `;

    await import("../../extension/review/review.js");
    await vi.waitFor(() => expect(document.querySelector("#review-list").textContent).toContain("Antigua"));

    await chrome.storage.local.set({ inactivityHours: 3 });
    await vi.waitFor(() => expect(document.querySelector("#status").textContent)
      .toContain("No hay pestañas inactivas"));
  });
  it("quita una pestaña cerrada externamente y descarta su selección", async () => {
    vi.resetModules();
    globalThis.chrome = createChromeMock({
      tabs: [{
        id: 11,
        title: "Antigua",
        url: "https://a.test",
        lastAccessed: Date.now() - 2 * 60 * 60 * 1000
      }],
      stored: { inactivityHours: 1 }
    });
    document.body.innerHTML = `
      <p id="threshold"></p>
      <p id="status"></p>
      <button id="open-options" type="button">Configurar período</button>
      <section id="review-list"></section>
      <dialog id="close-dialog"><p id="dialog-count"></p><button id="confirm-close"></button></dialog>
    `;

    await import("../../extension/review/review.js");
    await vi.waitFor(() => expect(document.querySelector("#review-list").textContent).toContain("Antigua"));
    [...document.querySelectorAll("#review-list button")]
      .find((button) => button.textContent === "Seleccionar").click();
    await vi.waitFor(() => expect(document.querySelector("#close-selected").hidden).toBe(false));

    await chrome.__setTabs([]);

    await vi.waitFor(() => expect(document.querySelector("#status").textContent)
      .toContain("No hay pestañas inactivas"));
    expect(document.querySelector("#close-selected").hidden).toBe(true);
  });
});
