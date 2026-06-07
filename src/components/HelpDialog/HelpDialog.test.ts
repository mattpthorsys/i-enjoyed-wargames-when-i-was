import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";

import HelpDialog from "./HelpDialog.vue";

describe("HelpDialog", () => {
  it("exposes accessible tabs and closes with Escape", async () => {
    const wrapper = mount(HelpDialog, {
      attachTo: document.body,
      props: { open: true },
    });

    const tabs = wrapper.findAll('[role="tab"]');
    expect(tabs).toHaveLength(4);
    expect(tabs[0]?.attributes("aria-selected")).toBe("true");

    await tabs[0]?.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.find('[role="tabpanel"]').text()).toContain(
      "TACTICAL ORDER CATALOG",
    );
    expect(tabs[1]?.attributes("aria-selected")).toBe("true");

    await wrapper.find(".help-dialog").trigger("keydown", {
      key: "Escape",
    });
    expect(wrapper.emitted("close")).toHaveLength(1);
    wrapper.unmount();
  });

  it("describes the actual two-seat cycle and contingency behavior", async () => {
    const wrapper = mount(HelpDialog, { props: { open: true } });
    expect(wrapper.text()).toContain("Red Cell acts first");
    await wrapper.findAll('[role="tab"]')[1]?.trigger("click");
    expect(wrapper.text()).toContain("future Blue phase");
  });
});
