import { describe, it, expect } from "vitest";
import { createChromeMock } from "../mocks/chrome.js";
import { queryReviewTabs } from "../../extension/lib/tabs.js";
import { classifyInactiveTabs } from "../../extension/lib/inactivity.js";

describe("eventos de pestañas", () => {
  it("simula activación y cierre externos sin persistir metadatos", () => {
    const chrome = createChromeMock({ tabs: [{ id: 1, lastAccessed: 100 }] });
    let activated = false;
    let removed = false;
    chrome.tabs.onActivated.addListener(() => { activated = true; });
    chrome.tabs.onRemoved.addListener(() => { removed = true; });
    chrome.__emit("tabs.onActivated", { tabId: 1 });
    chrome.__emit("tabs.onRemoved", { tabId: 1 });
    expect(activated).toBe(true);
    expect(removed).toBe(true);
  });
  it("no clasifica como inactiva una pestaña restaurada sin timestamp verificable", async () => {
    globalThis.chrome = createChromeMock({
      tabs: [{ id: 9, title: "Restaurada", url: "https://restored.test" }]
    });

    const restoredTabs = await queryReviewTabs();
    expect(restoredTabs[0].lastAccessedMs).toBeNull();
    expect(classifyInactiveTabs(restoredTabs, 1)).toEqual([]);
  });
});
