import { describe, it, expect, vi } from "vitest";
import { createChromeMock } from "../mocks/chrome.js";

describe("cierre confirmado", () => {
  async function openReview(tabs) {
    vi.resetModules();
    globalThis.chrome = createChromeMock({
      tabs,
      stored: { inactivityHours: 1 }
    });
    document.body.innerHTML = `
      <p id="threshold"></p>
      <p id="status"></p>
      <button id="open-options" type="button">Configurar período</button>
      <section id="review-list"></section>
      <dialog id="close-dialog">
        <p id="dialog-count"></p>
        <button id="confirm-close" type="button">Cerrar seleccionadas</button>
        <button id="cancel-close" type="button">Cancelar</button>
      </dialog>
    `;
    const dialog = document.querySelector("#close-dialog");
    dialog.showModal = vi.fn();
    dialog.close = vi.fn();
    await import("../../extension/review/review.js");
    await vi.waitFor(() => expect(document.querySelector("#review-list").querySelector("button"))
      .toBeTruthy());
    return { chrome, dialog };
  }

  it("muestra el conteo y cierra únicamente las pestañas seleccionadas tras confirmar", async () => {
    const { chrome } = await openReview([
      { id: 1, title: "Antigua 1", url: "https://one.test", lastAccessed: Date.now() - 2 * 60 * 60 * 1000 },
      { id: 2, title: "Antigua 2", url: "https://two.test", lastAccessed: Date.now() - 2 * 60 * 60 * 1000 }
    ]);
    globalThis.chrome = chrome;
    const remove = vi.spyOn(chrome.tabs, "remove");
    const selectButtons = [...document.querySelectorAll("#review-list button")]
      .filter((button) => button.textContent === "Seleccionar");
    selectButtons[0].click();
    await vi.waitFor(() => expect(document.querySelector("#close-selected").hidden).toBe(false));
    document.querySelector("#close-selected").click();
    expect(document.querySelector("#dialog-count").textContent).toContain("1 pestaña(s)");

    document.querySelector("#confirm-close").click();
    await vi.waitFor(() => expect(remove).toHaveBeenCalledWith([1]));
  });

  it("no cierra pestañas cuando se cancela la confirmación", async () => {
    const { chrome } = await openReview([
      { id: 2, title: "Antigua", url: "https://two.test", lastAccessed: Date.now() - 2 * 60 * 60 * 1000 }
    ]);
    const remove = vi.spyOn(chrome.tabs, "remove");
    [...document.querySelectorAll("#review-list button")]
      .find((button) => button.textContent === "Seleccionar").click();
    await vi.waitFor(() => expect(document.querySelector("#close-selected").hidden).toBe(false));
    document.querySelector("#close-selected").click();
    document.querySelector("#cancel-close").click();

    expect(remove).not.toHaveBeenCalled();
  });

  it("omite una pestaña cerrada externamente antes de confirmar", async () => {
    const { chrome } = await openReview([
      { id: 3, title: "Antigua", url: "https://three.test", lastAccessed: Date.now() - 2 * 60 * 60 * 1000 }
    ]);
    const remove = vi.spyOn(chrome.tabs, "remove");
    [...document.querySelectorAll("#review-list button")]
      .find((button) => button.textContent === "Seleccionar").click();
    await vi.waitFor(() => expect(document.querySelector("#close-selected").hidden).toBe(false));
    document.querySelector("#close-selected").click();
    await chrome.__setTabs([]);

    document.querySelector("#confirm-close").click();
    await vi.waitFor(() => expect(document.querySelector("#status").textContent)
      .toContain("No hay pestañas inactivas"));
    expect(remove).not.toHaveBeenCalled();
  });
});
