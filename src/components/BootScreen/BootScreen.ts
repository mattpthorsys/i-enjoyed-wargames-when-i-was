import { defineComponent, onBeforeUnmount, ref } from "vue";

import { bootLines } from "@/game/data";

export default defineComponent({
  name: "BootScreen",
  emits: {
    enter: () => true,
  },
  setup(_props, { emit }) {
    const visibleLines = ref<string[]>([]);
    const ready = ref(false);
    let lineIndex = 0;

    const timer = setInterval(() => {
      const line = bootLines[lineIndex];
      if (line !== undefined) {
        visibleLines.value.push(line);
        lineIndex += 1;
      }
      if (lineIndex >= bootLines.length) {
        clearInterval(timer);
        ready.value = true;
      }
    }, 110);

    onBeforeUnmount(() => clearInterval(timer));

    return {
      visibleLines,
      ready,
      enter: () => emit("enter"),
    };
  },
});
