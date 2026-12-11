export function mapTab(tab) {
  if (!tab || typeof tab.id !== "number") return null;
  return {
    id: tab.id,
    title: typeof tab.title === "string" && tab.title.trim() ? tab.title : null,
    url: typeof tab.url === "string" && tab.url.trim() ? tab.url : null,
    lastAccessedMs: typeof tab.lastAccessed === "number" && Number.isFinite(tab.lastAccessed)
      ? tab.lastAccessed
      : null
  };
}

export async function queryReviewTabs(tabApi = chrome.tabs) {
  const tabs = await tabApi.query({});
  if (!Array.isArray(tabs)) throw new Error("La consulta del navegador no devolvió una lista de pestañas.");
  return tabs.map(mapTab).filter(Boolean).slice(0, 500);
}
