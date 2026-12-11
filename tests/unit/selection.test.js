import { describe, it, expect } from "vitest";
import { createSelection, toggleSelection, keepTab, invalidateSelection } from "../../extension/lib/selection.js";

describe("selección de revisión", () => {
  it("selecciona y deselecciona una pestaña", () => {
    let selected = createSelection();
    selected = toggleSelection(selected, 7);
    expect([...selected]).toEqual([7]);
    selected = toggleSelection(selected, 7);
    expect([...selected]).toEqual([]);
  });
  it("conservar elimina la decisión individual", () => {
    expect([...keepTab(new Set([1, 2]), 1)]).toEqual([2]);
  });
  it("invalida selección obsoleta", () => {
    expect([...invalidateSelection(new Set([1, 2]), [2, 3])]).toEqual([2]);
  });
});
