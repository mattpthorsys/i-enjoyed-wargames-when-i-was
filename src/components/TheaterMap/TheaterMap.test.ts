import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import TheaterMap from "./TheaterMap.vue";

describe("TheaterMap view controls", () => {
  it("zooms in and restores the map to its default view", async () => {
    const wrapper = mount(TheaterMap, {
      props: {
        cycle: 1,
        maxCycles: 12,
        mode: "exercise",
        activeSide: "red",
        events: [],
        selectedRegionId: null,
        tutorialStep: null,
        tutorialStepNumber: 1,
        flashMessage: "",
        flashIcon: "system",
        effects: [],
      },
    });
    const controls = wrapper.findAll(".map-view-controls button");

    expect(controls[0]?.attributes("disabled")).toBeDefined();
    await controls[2]?.trigger("click");
    expect(wrapper.find(".map-zoom-content").attributes("style")).toContain(
      "scale(1.25)",
    );

    await controls[1]?.trigger("click");
    expect(wrapper.find(".map-zoom-content").attributes("style")).toContain(
      "scale(1)",
    );
    expect(controls[0]?.attributes("disabled")).toBeDefined();
  });
});
