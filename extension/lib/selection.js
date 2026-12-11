export function createSelection() {
  return new Set();
}

export function toggleSelection(selected, tabId) {
  const next = new Set(selected);
  if (next.has(tabId)) next.delete(tabId);
  else next.add(tabId);
  return next;
}

export function keepTab(selected, tabId) {
  const next = new Set(selected);
  next.delete(tabId);
  return next;
}

export function invalidateSelection(selected, liveTabIds) {
  const live = new Set(liveTabIds);
  return new Set([...selected].filter((tabId) => live.has(tabId)));
}
