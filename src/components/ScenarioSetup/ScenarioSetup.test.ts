import { mount } from "@vue/test-utils";
import { reactive } from "vue";
import { describe, expect, it } from "vitest";

import type { ScenarioConfig } from "@/game/types";

import ScenarioSetup from "./ScenarioSetup.vue";

function createConfig(): ScenarioConfig {
  return reactive({
    profile: "both",
    objective: "balanced",
    blueController: "human",
    redController: "human",
    blueDoctrine: "evidence",
    redDoctrine: "deception",
  });
}

describe("ScenarioSetup", () => {
  it("forces WOPR into the opposing seat for one-sided profiles", async () => {
    const config = createConfig();
    const wrapper = mount(ScenarioSetup, { props: { config } });

    expect(wrapper.findAll(".setup-choice .icon-glyph")).toHaveLength(3);
    expect(wrapper.findAll(".objective-choice")).toHaveLength(4);
    await wrapper
      .find('[data-objective="preserveOrder"]')
      .trigger("click");
    expect(config.objective).toBe("preserveOrder");
    await wrapper.find('[data-profile="defense"]').trigger("click");
    expect(config.redController).toBe("ai");
    expect(
      wrapper.find('[data-seat="red"][data-controller="human"]').attributes("disabled"),
    ).toBeDefined();

    config.blueController = "human";
    await wrapper.find('[data-profile="offense"]').trigger("click");
    expect(config.blueController).toBe("ai");
    expect(
      wrapper.find('[data-seat="blue"][data-controller="human"]').attributes("disabled"),
    ).toBeDefined();
  });

  it("allows independent Human or WOPR assignment in combined mode", async () => {
    const config = createConfig();
    const wrapper = mount(ScenarioSetup, { props: { config } });

    await wrapper.find('[data-profile="both"]').trigger("click");
    await wrapper
      .find('[data-seat="blue"][data-controller="ai"]')
      .trigger("click");
    await wrapper
      .find('[data-seat="red"][data-controller="ai"]')
      .trigger("click");
    await wrapper.find("[data-start-exercise]").trigger("click");

    expect(wrapper.emitted("start")?.[0]?.[0]).toMatchObject({
      profile: "both",
      blueController: "ai",
      redController: "ai",
    });
  });
});
