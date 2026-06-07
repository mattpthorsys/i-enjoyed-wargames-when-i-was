import {
  computed,
  defineComponent,
  ref,
  type PropType,
} from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import type { TurnHistoryEntry } from "@/game/types";

export default defineComponent({
  name: "AfterActionLedger",
  components: { IconGlyph },
  props: {
    entries: {
      type: Array as PropType<readonly TurnHistoryEntry[]>,
      required: true,
    },
  },
  setup(props) {
    const selectedId = ref(props.entries.at(-1)?.id ?? null);
    const selectedEntry = computed(
      () =>
        props.entries.find((entry) => entry.id === selectedId.value) ??
        props.entries.at(-1) ??
        null,
    );

    function formatNumber(value: number): string {
      return Math.max(0, Math.round(value)).toLocaleString("en-US");
    }

    function actorLabel(entry: TurnHistoryEntry): string {
      if (entry.actor === "red") return "RED CELL";
      if (entry.actor === "blue") return "BLUE COMMAND";
      return "WOPR RESOLUTION";
    }

    return {
      selectedId,
      selectedEntry,
      formatNumber,
      actorLabel,
    };
  },
});
