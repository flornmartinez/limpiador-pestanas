import { describe, it, expect, vi } from "vitest";
import { createChromeMock } from "../mocks/chrome.js";

describe("navegación de opciones", () => {
  it("invoca openOptionsPage al seleccionar el acceso desde la revisión", async () => {
    const chrome = createChromeMock();
    globalThis.chrome = chrome;
    document.body.innerHTML = `
      <p id="threshold"></p>
      <p id="status"></p>
      <button id="open-options" type="button">Configurar período</button>
      <section id="review-list"></section>
      <dialog id="close-dialog"><p id="dialog-count"></p><button id="confirm-close"></button></dialog>
    `;
    const open = vi.spyOn(chrome.runtime, "openOptionsPage");
    await import("../../extension/review/review.js");
    document.querySelector("#open-options").click();
    expect(open).toHaveBeenCalledOnce();
  });
});
