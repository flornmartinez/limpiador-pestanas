import { classifyInactiveTabs, getUnknownActivityReason } from "../lib/inactivity.js";
import { readInactivityHours } from "../lib/preferences.js";
import { queryReviewTabs } from "../lib/tabs.js";
import { createSelection, toggleSelection, keepTab, invalidateSelection } from "../lib/selection.js";

const list = document.querySelector("#review-list");
const status = document.querySelector("#status");
const threshold = document.querySelector("#threshold");
const optionsButton = document.querySelector("#open-options");
const dialog = document.querySelector("#close-dialog");
const dialogCount = document.querySelector("#dialog-count");
const confirmClose = document.querySelector("#confirm-close");

let inactivityHours = 720;
let selected = createSelection();
let keepIds = new Set();

function createText(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

async function refresh() {
  try {
    inactivityHours = await readInactivityHours();
  } catch (_error) {
    selected = createSelection();
    list.replaceChildren();
    threshold.textContent = "";
    status.textContent = "No se pudo leer el período guardado; la revisión no está disponible.";
    renderCloseControl();
    return;
  }
  threshold.textContent = `Pestañas inactivas durante al menos ${inactivityHours} horas`;
  let tabs;
  try {
    tabs = await queryReviewTabs();
  } catch (_error) {
    selected = createSelection();
    list.replaceChildren();
    status.textContent = "No se pudieron consultar las pestañas. Inténtelo nuevamente.";
    renderCloseControl();
    return;
  }
  const liveIds = tabs.map((tab) => tab.id);
  selected = invalidateSelection(selected, liveIds);
  const inactive = classifyInactiveTabs(tabs, inactivityHours).filter((tab) => !keepIds.has(tab.id));
  const unknown = tabs.filter((tab) => getUnknownActivityReason(tab) !== null);
  render(inactive, unknown);
}

function render(tabs, unknown = []) {
  list.replaceChildren();
  if (tabs.length === 0 && unknown.length === 0) {
    status.textContent = "No hay pestañas inactivas verificables en este momento.";
  } else {
    status.textContent = `${tabs.length} pestaña(s) inactiva(s) verificable(s)${unknown.length ? `; ${unknown.length} con actividad desconocida` : ""}.`;
  }
  tabs.forEach((tab) => {
    const card = document.createElement("article");
    card.className = `tab-card${selected.has(tab.id) ? " selected" : ""}`;

    const details = document.createElement("div");
    details.append(
      createText("p", tab.title ?? "Título no disponible", "tab-title"),
      createText("p", tab.url ?? "URL no disponible", "tab-url")
    );
    const unknown = getUnknownActivityReason(tab);
    if (unknown) details.append(createText("p", unknown, "tab-url"));

    const actions = document.createElement("div");
    actions.className = "actions";
    const keepButton = createText("button", "Conservar", ""); keepButton.type = "button";
    keepButton.addEventListener("click", () => {
      keepIds.add(tab.id);
      selected = keepTab(selected, tab.id);
      refresh();
    });
    const selectButton = createText("button", selected.has(tab.id) ? "Deseleccionar" : "Seleccionar", ""); selectButton.type = "button";
    selectButton.addEventListener("click", () => {
      selected = toggleSelection(selected, tab.id);
      refresh();
    });
    actions.append(keepButton, selectButton);
    card.append(details, actions);
    list.append(card);
  });
  renderCloseControl();
}

function renderCloseControl() {
  let control = document.querySelector("#close-selected");
  if (!control) {
    control = createText("button", "Cerrar seleccionadas", "primary");
    control.id = "close-selected";
    control.type = "button";
    status.insertAdjacentElement("afterend", control);
  }
  control.hidden = selected.size === 0;
  control.onclick = async () => {
    let liveTabs;
    try {
      liveTabs = await queryReviewTabs();
    } catch (_error) {
      status.textContent = "No se pudieron verificar las pestañas seleccionadas.";
      return;
    }
    selected = invalidateSelection(selected, liveTabs.map((tab) => tab.id));
    if (selected.size === 0) { await refresh(); return; }
    dialogCount.textContent = `Se cerrarán ${selected.size} pestaña(s) seleccionada(s).`;
    dialog.showModal();
  };
}

confirmClose.addEventListener("click", async (event) => {
  event.preventDefault();
  try {
    const liveTabs = await queryReviewTabs();
    const liveIds = new Set(liveTabs.map((tab) => tab.id));
    const exactIds = [...selected].filter((id) => liveIds.has(id));
    if (exactIds.length > 0) await chrome.tabs.remove(exactIds);
    selected = createSelection();
    dialog.close();
    await refresh();
  } catch (_error) {
    dialogCount.textContent = "No se pudo completar el cierre. Las pestañas no se consideraron cerradas.";
  }
});

dialog.addEventListener("close", () => {
  if (dialog.returnValue !== "confirm") return;
});

optionsButton.addEventListener("click", async () => {
  try {
    await chrome.runtime.openOptionsPage();
  } catch (_error) {
    status.textContent = "No se pudo abrir la configuración de la extensión.";
  }
});
chrome.tabs.onActivated.addListener(() => {
  selected = createSelection();
  refresh();
});
chrome.tabs.onRemoved.addListener(refresh);
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.inactivityHours) {
    selected = createSelection();
    refresh();
  }
});

refresh();
