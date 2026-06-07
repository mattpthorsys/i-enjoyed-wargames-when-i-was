import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import ModeSelect from "./ModeSelect.vue";

describe("ModeSelect", () => {
  it("offers defensive training, offensive training, and configuration", async () => {
    const wrapper = mount(ModeSelect);
    const cards = wrapper.findAll(".mode-card");

    expect(cards).toHaveLength(3);
    expect(wrapper.findAll(".mode-card .icon-glyph")).toHaveLength(3);
    expect(wrapper.text()).toContain("DEFENSIVE WALKTHROUGH");
    expect(wrapper.text()).toContain("OFFENSIVE WALKTHROUGH");
    expect(wrapper.text()).toContain("THEATER EXERCISE");

    await cards[1]?.trigger("click");
    expect(wrapper.emitted("select")?.[0]).toEqual(["offenseTutorial"]);
  });
});
