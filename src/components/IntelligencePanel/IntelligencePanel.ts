import { defineComponent, type PropType } from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import type { LogEntry } from "@/game/types";

export default defineComponent({
  name: "IntelligencePanel",
  components: { IconGlyph },
  props: {
    logs: {
      type: Array as PropType<readonly LogEntry[]>,
      required: true,
    },
  },
});
