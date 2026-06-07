import { describe, expect, it } from "vitest";

import { applyOffenseOrder, createInitialState } from "./engine";
import { createHistoryEntry } from "./history";

describe("turn history", () => {
  it("stores an immutable snapshot of the actor state", () => {
    const state = createInitialState("offenseTutorial", 7);
    applyOffenseOrder(state, "coast", "pressure");
    const entry = createHistoryEntry(state, {
      id: 1,
      actor: "red",
      icon: "pressure",
      action: "APPLY PRESSURE",
      result: "Pressure applied.",
      regionId: "coast",
    });

    state.redScore = 999;
    state.offenseAssets.initiative = 0;
    state.attribution = 100;

    expect(entry.snapshot.redScore).toBe(4);
    expect(entry.snapshot.initiative).toBe(7);
    expect(entry.snapshot.attribution).toBe(15);
    expect(entry.regionCode).toBe("C-ARC");
    expect(entry.icon).toBe("pressure");
  });
});
