import { defineComponent, type PropType } from "vue";

import AfterActionLedger from "@/components/AfterActionLedger/AfterActionLedger.vue";
import type {
  EndAssessment,
  GameState,
  TurnHistoryEntry,
} from "@/game/types";

export default defineComponent({
  name: "EndScreen",
  components: { AfterActionLedger },
  props: {
    state: {
      type: Object as PropType<GameState>,
      required: true,
    },
    assessment: {
      type: Object as PropType<EndAssessment>,
      required: true,
    },
    history: {
      type: Array as PropType<readonly TurnHistoryEntry[]>,
      required: true,
    },
  },
  emits: {
    replay: () => true,
    modes: () => true,
  },
  setup(_props, { emit }) {
    function formatNumber(value: number): string {
      return Math.max(0, Math.round(value)).toLocaleString("en-US");
    }

    return {
      formatNumber,
      replay: () => emit("replay"),
      modes: () => emit("modes"),
    };
  },
});
