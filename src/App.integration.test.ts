import { mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App.vue";

async function leaveBoot(wrapper: ReturnType<typeof mount>): Promise<void> {
  await vi.advanceTimersByTimeAsync(1_500);
  await wrapper.find(".boot-screen .terminal-button").trigger("click");
}

describe("application programs", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("completes the defensive tutorial", async () => {
    const wrapper = mount(App, { attachTo: document.body });
    await leaveBoot(wrapper);

    await wrapper.find('[data-mode="defenseTutorial"]').trigger("click");
    expect(wrapper.find(".tutorial-panel").text()).toContain("CENTRAL METRO");

    await wrapper.find('[data-region="central"]').trigger("click");
    await wrapper.find('[data-action="sample"]').trigger("click");
    expect(
      wrapper.find('[data-action="sample"] .icon-glyph').exists(),
    ).toBe(true);
    await wrapper.find(".commit-button").trigger("click");
    expect(wrapper.find('[data-effect-icon="sample"]').exists()).toBe(true);
    await vi.advanceTimersByTimeAsync(700);

    await wrapper.find('[data-action="shelter"]').trigger("click");
    await wrapper.find(".commit-button").trigger("click");
    await vi.advanceTimersByTimeAsync(700);

    await wrapper.find('[data-region="coast"]').trigger("click");
    await wrapper.find('[data-action="sample"]').trigger("click");
    await wrapper.find(".commit-button").trigger("click");
    await vi.advanceTimersByTimeAsync(700);

    await wrapper.find('[data-region="delta"]').trigger("click");
    await wrapper.find('[data-action="medical"]').trigger("click");
    await wrapper.find(".commit-button").trigger("click");
    await vi.advanceTimersByTimeAsync(700);

    expect(wrapper.find(".end-screen h2").text()).toBe(
      "INSTRUCTION COMPLETE",
    );
    expect(wrapper.findAll(".history-entry").length).toBeGreaterThan(4);
    expect(wrapper.find(".history-entry .icon-glyph").exists()).toBe(true);
    await wrapper.find(".history-entry.blue").trigger("click");
    expect(wrapper.find(".history-inspector").text()).toContain("BLUE COMMAND");
    expect(wrapper.find(".history-inspector").text()).toContain("PUBLIC ORDER");
    wrapper.unmount();
  });

  it("completes offensive training with WOPR-BLUE responses", async () => {
    const wrapper = mount(App, { attachTo: document.body });
    await leaveBoot(wrapper);
    await wrapper.find('[data-mode="offenseTutorial"]').trigger("click");

    const lessons = [
      ["coast", "recon"],
      ["central", "feint"],
      ["delta", "pressure"],
      ["north", "surge"],
    ] as const;

    for (const [index, [region, action]] of lessons.entries()) {
      await wrapper.find(`[data-region="${region}"]`).trigger("click");
      await wrapper.find(`[data-action="${action}"]`).trigger("click");
      await wrapper.find(".commit-button").trigger("click");
      await vi.advanceTimersByTimeAsync(3_000);
      if (index === 2) {
        expect(wrapper.find(".event-log").text()).toContain("WOPR-BLUE");
      }
    }

    expect(wrapper.find(".end-screen h2").text()).toBe(
      "RED CELL INSTRUCTION COMPLETE",
    );
    wrapper.unmount();
  });

  it("configures and controls an AI against AI combined exercise", async () => {
    const wrapper = mount(App, { attachTo: document.body });
    await leaveBoot(wrapper);
    await wrapper.find('[data-mode="exercise"]').trigger("click");

    expect(wrapper.findAll(".setup-choice")).toHaveLength(3);
    await wrapper.find('[data-profile="both"]').trigger("click");
    await wrapper
      .find('[data-seat="blue"][data-controller="ai"]')
      .trigger("click");
    await wrapper
      .find('[data-seat="red"][data-controller="ai"]')
      .trigger("click");
    await wrapper.find("[data-start-exercise]").trigger("click");

    await vi.advanceTimersByTimeAsync(4_800);
    expect(wrapper.find(".event-log").text()).toContain("WOPR-RED");
    expect(wrapper.find(".event-log").text()).toContain("WOPR-BLUE");
    expect(wrapper.find(".event-log .icon-glyph").exists()).toBe(true);

    const controls = wrapper.findAll(".spectator-controls button");
    expect(controls).toHaveLength(2);
    await controls[0]?.trigger("click");
    const pausedCycle = wrapper.findAll(".map-header span")[1]?.text();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(wrapper.findAll(".map-header span")[1]?.text()).toBe(pausedCycle);

    await controls[1]?.trigger("click");
    expect(controls[1]?.text()).toContain("2X");
    wrapper.unmount();
  });

  it("arms and executes a Blue contingency on a later phase", async () => {
    const wrapper = mount(App, { attachTo: document.body });
    await leaveBoot(wrapper);
    await wrapper.find('[data-mode="exercise"]').trigger("click");
    await wrapper.find('[data-profile="both"]').trigger("click");
    await wrapper
      .find('[data-seat="red"][data-controller="human"]')
      .trigger("click");
    await wrapper.find("[data-start-exercise]").trigger("click");

    await wrapper.find('[data-region="coast"]').trigger("click");
    await wrapper.find('[data-action="pressure"]').trigger("click");
    await wrapper.find(".commit-button").trigger("click");

    await wrapper.find('[data-region="coast"]').trigger("click");
    await wrapper.find('[data-action="sample"]').trigger("click");
    await wrapper.find("[data-queue-contingency]").trigger("click");
    expect(wrapper.find(".contingency-controls").text()).toContain(
      "CONTINGENCY ARMED",
    );

    await wrapper.find('[data-action="medical"]').trigger("click");
    await wrapper.find(".commit-button").trigger("click");
    await vi.advanceTimersByTimeAsync(700);

    await wrapper.find('[data-region="north"]').trigger("click");
    await wrapper.find('[data-action="recon"]').trigger("click");
    await wrapper.find(".commit-button").trigger("click");
    await vi.advanceTimersByTimeAsync(1_200);

    expect(wrapper.find(".event-log").text()).toContain(
      "Confidence condition met",
    );
    expect(wrapper.find(".cycle-report").exists()).toBe(true);
    wrapper.unmount();
  });

  it("opens accurate contextual help from a visible control", async () => {
    const wrapper = mount(App, { attachTo: document.body });
    await leaveBoot(wrapper);
    await wrapper.find('[data-mode="defenseTutorial"]').trigger("click");

    const helpButtons = wrapper.findAll(".context-help-trigger");
    expect(helpButtons.length).toBeGreaterThan(0);
    await helpButtons[0]?.trigger("click");
    expect(wrapper.find(".context-menu-popup").text()).toContain(
      "FIELD SAMPLE",
    );
    wrapper.unmount();
  });
});
