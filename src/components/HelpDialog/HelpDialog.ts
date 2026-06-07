import { defineComponent } from "vue";

export default defineComponent({
  name: "HelpDialog",
  props: {
    open: { type: Boolean, required: true },
  },
  emits: {
    close: () => true,
  },
  setup(_props, { emit }) {
    return { close: () => emit("close") };
  },
});
