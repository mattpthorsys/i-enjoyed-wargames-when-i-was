import { defineComponent, ref } from "vue";

export default defineComponent({
  name: "HelpDialog",
  props: {
    open: { type: Boolean, required: true },
  },
  emits: {
    close: () => true,
  },
  setup(_props, { emit }) {
    const activeTab = ref<"gameplay" | "moves" | "doctrines" | "glossary">("gameplay");
    return {
      activeTab,
      close: () => emit("close"),
    };
  },
});
