import { beforeEach, describe, it, expect, vi } from "vitest";
import { createChromeMock } from "../mocks/chrome.js";

describe("acción de extensión", () => {
  beforeEach(() => {
    vi.resetModules();
    globalThis.chrome = createChromeMock();
  });
  it("abre la revisión en una pestaña nueva al hacer clic en el ícono", async () => {
    const create = vi.spyOn(chrome.tabs, "create");
    await import("../../extension/service-worker.js");
    await chrome.__emit("action.onClicked", { id: 12 });
    expect(create).toHaveBeenCalledWith({ url: "chrome-extension://test/review/review.html" });
  });
});
