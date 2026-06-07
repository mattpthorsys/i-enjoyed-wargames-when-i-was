import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import {
  applyDefenseOrder,
  applyOffenseOrder,
  createInitialState,
} from "@/game/engine";
import { createHistoryEntry } from "@/game/history";

import AfterActionLedger from "./AfterActionLedger.vue";

describe("AfterActionLedger", () => {
  it("shows the selected actor's historical statistics", async () => {
    const state = createInitialState("exercise", 13, {
      profile: "both",
      objective: "balanced",
      blueController: "ai",
      redController: "human",
      blueDoctrine: "protection",
      redDoctrine: "pressure",
    });

    applyOffenseOrder(state, "central", "pressure");
    const redEntry = createHistoryEntry(state, {
      id: 1,
      actor: "red",
      action: "APPLY PRESSURE",
      result: "Pressure applied.",
      regionId: "central",
    });
    state.activeSide = "blue";
    applyDefenseOrder(state, "central", "sample");
    const blueEntry = createHistoryEntry(state, {
      id: 2,
      actor: "blue",
      action: "FIELD SAMPLE",
      result: "Sample collected.",
      regionId: "central",
    });

    const wrapper = mount(AfterActionLedger, {
      props: { entries: [redEntry, blueEntry] },
    });

    expect(wrapper.find(".history-inspector").text()).toContain("WOPR-BLUE");
    expect(wrapper.findAll(".history-entry .icon-glyph")).toHaveLength(2);
    expect(wrapper.find(".history-inspector .icon-glyph").exists()).toBe(true);
    expect(wrapper.find(".history-inspector").text()).toContain(
      "PROTECTION-FIRST",
    );
    expect(wrapper.find(".history-inspector").text()).toContain("SENSORS");

    await wrapper.find('[data-history-id="1"]').trigger("click");
    expect(wrapper.find(".history-inspector").text()).toContain("HUMAN");
    expect(wrapper.find(".history-inspector").text()).toContain("PRESSURE");
    expect(wrapper.find(".history-inspector").text()).toContain("INITIATIVE");
    expect(wrapper.find(".history-inspector").text()).toContain("ATTRIBUTION");
  });
});
