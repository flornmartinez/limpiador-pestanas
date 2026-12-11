export function createChromeMock({ tabs = [], stored = {}, storageData = null } = {}) {
  const data = storageData ?? { ...stored };
  let tabData = [...tabs];
  const listeners = {};
  const listener = (name) => ({
    addListener(fn) { (listeners[name] ||= []).push(fn); },
    removeListener(fn) { listeners[name] = (listeners[name] || []).filter((item) => item !== fn); },
    hasListener(fn) { return (listeners[name] || []).includes(fn); }
  });

  const chrome = {
    runtime: {
      getURL: (path) => `chrome-extension://test/${path}`,
      openOptionsPage: async () => {},
      lastError: null
    },
    action: { onClicked: listener("action.onClicked") },
    tabs: {
      query: async () => [...tabData],
      remove: async (ids) => {
        const values = Array.isArray(ids) ? ids : [ids];
        const removedTabs = tabData.filter((tab) => values.includes(tab.id));
        tabData = tabData.filter((tab) => !values.includes(tab.id));
        await Promise.all(removedTabs.map((tab) =>
          chrome.__emit("tabs.onRemoved", tab.id, { isWindowClosing: false })));
      },
      create: async (options) => ({ id: 999, ...options }),
      onActivated: listener("tabs.onActivated"),
      onRemoved: listener("tabs.onRemoved")
    },
    storage: {
      local: {
        get: async (key) => key === null ? { ...data } : (key in data ? { [key]: data[key] } : {}),
        set: async (value) => {
          const changes = {};
          for (const [key, newValue] of Object.entries(value)) {
            changes[key] = { oldValue: data[key], newValue };
            data[key] = newValue;
          }
          await chrome.__emit("storage.onChanged", changes, "local");
        }
      },
      onChanged: listener("storage.onChanged")
    }
  };

  chrome.__emit = (name, ...args) => Promise.all((listeners[name] || []).map((fn) => fn(...args)));
  chrome.__setTabs = async (nextTabs) => {
    const nextIds = new Set(nextTabs.map((tab) => tab.id));
    const removedTabs = tabData.filter((tab) => !nextIds.has(tab.id));
    tabData = [...nextTabs];
    await Promise.all(removedTabs.map((tab) =>
      chrome.__emit("tabs.onRemoved", tab.id, { isWindowClosing: false })));
  };
  chrome.__data = data;
  return chrome;
}
