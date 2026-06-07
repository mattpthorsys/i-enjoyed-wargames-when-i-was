import { defineComponent } from "vue";

export default defineComponent({
  name: "TopBar",
  props: {
    clock: { type: String, required: true },
    phase: { type: String, required: true },
  },
  emits: {
    "open-help": () => true,
  },
});
