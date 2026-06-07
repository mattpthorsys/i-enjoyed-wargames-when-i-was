import { computed, defineComponent, type PropType } from "vue";

import { clamp } from "@/game/engine";
import type { CycleReport, GameState } from "@/game/types";

export default defineComponent({
  name: "ForecastPanel",
  props: {
    state: {
      type: Object as PropType<GameState>,
      required: true,
    },
    report: {
      type: Object as PropType<CycleReport | null>,
      default: null,
    },
  },
  setup(props) {
    const unresolved = computed(() => props.state.activeEvents.length);
    const severe = computed(
      () =>
        props.state.activeEvents.filter(
          (event) => event.severity >= 2 && event.age > 0,
        ).length,
    );
    const assessment = computed(() => {
      if (severe.value > 0) {
        return "One or more indicators are consistent with a high-consequence event.";
      }
      if (unresolved.value >= 3) {
        return "Response capacity may be diluted across simultaneous reports.";
      }
      if (unresolved.value === 0) {
        return "No active indicators. Strategic warning remains elevated.";
      }
      return "Signal environment remains ambiguous.";
    });
    const projectedMedicalLoad = computed(() =>
      Math.round(
        clamp(props.state.medicalLoad + unresolved.value * 2.3, 0, 100),
      ),
    );

    return {
      unresolved,
      assessment,
      projectedMedicalLoad,
    };
  },
});
