import { computed, defineComponent, type PropType } from "vue";

import { INITIAL_POPULATION } from "@/game/data";
import { getObjectiveStatus } from "@/game/engine";
import type { GameState, ProgramDefinition } from "@/game/types";

export default defineComponent({
  name: "StatusPanel",
  props: {
    state: {
      type: Object as PropType<GameState>,
      required: true,
    },
    program: {
      type: Object as PropType<ProgramDefinition>,
      required: true,
    },
    contest: { type: Boolean, required: true },
  },
  setup(props) {
    const survival = computed(
      () => (props.state.population / INITIAL_POPULATION) * 100,
    );
    const assetRows = computed(() => [
      { label: "FIELD SENSOR PKG", value: props.state.assets.sensors },
      { label: "MEDICAL TEAMS", value: props.state.assets.medical },
      { label: "DECON UNITS", value: props.state.assets.decon },
      { label: "PUBLIC TRUST", value: props.state.assets.trust },
    ]);
    const objective = computed(() => getObjectiveStatus(props.state));

    return { survival, assetRows, objective };
  },
});
