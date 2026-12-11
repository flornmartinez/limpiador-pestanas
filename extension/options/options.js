import { convertPeriod, readInactivityHours, saveInactivityHours } from "../lib/preferences.js";

const form = document.querySelector("#preferences-form");
const unit = document.querySelector("#unit");
const period = document.querySelector("#period");
const message = document.querySelector("#message");
const current = document.querySelector("#current");
const saveButton = form.querySelector('button[type="submit"]');

async function showCurrent() {
  try {
    const hours = await readInactivityHours();
    current.textContent = `Período guardado: ${hours} horas`;
    period.value = unit.value === "days" ? String(Math.round(hours / 24)) : String(hours);
  } catch (_error) {
    current.textContent = "No se pudo leer la preferencia guardada.";
    message.textContent = "Recargue la página; si el problema continúa, revise el almacenamiento de la extensión.";
    saveButton.disabled = true;
  }
}

unit.addEventListener("change", () => {
  message.textContent = "";
  period.value = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const hours = convertPeriod(period.value, unit.value);
  if (hours === null) {
    message.textContent = "Entrada inválida. Use un entero dentro del intervalo permitido.";
    return;
  }
  const result = await saveInactivityHours(hours);
  if (!result.ok) {
    message.textContent = result.reason === "storage"
      ? "No se pudo guardar el período. Se conserva el último valor válido."
      : "Entrada inválida. Se conserva el último período válido.";
    return;
  }
  current.textContent = `Período guardado: ${result.hours} horas`;
  message.textContent = unit.value === "days"
    ? `Se convirtió a ${result.hours} horas y se guardó correctamente.`
    : "Período guardado correctamente.";
});

showCurrent();
