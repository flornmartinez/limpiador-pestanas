import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

describe("privacidad", () => {
  it("manifiesto sin alarmas, notificaciones, scripts o hosts externos", () => {
    const manifest = JSON.parse(readFileSync("extension/manifest.json", "utf8"));
    expect(manifest.permissions.sort()).toEqual(["storage", "tabs"]);
    expect(manifest.permissions).not.toContain("notifications");
    expect(manifest.permissions).not.toContain("alarms");
  });
  it("no contiene permisos ni llamadas externas prohibidas", () => {
    const sources = [
      readFileSync("extension/service-worker.js", "utf8"),
      readFileSync("extension/review/review.js", "utf8"),
      readFileSync("extension/options/options.js", "utf8")
    ].join("\n");
    expect(sources).not.toContain("chrome.alarms");
    expect(sources).not.toContain("chrome.notifications");
    expect(sources).not.toContain("fetch(");
  });
});
