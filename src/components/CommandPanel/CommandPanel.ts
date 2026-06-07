import { computed, defineComponent, type PropType } from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import type {
  ActionId,
  ActiveEvent,
  DefenseActionDefinition,
  GameState,
  OffenseActionDefinition,
  Region,
  TutorialStep,
} from "@/game/types";

type ActionDefinition = DefenseActionDefinition | OffenseActionDefinition;

export default defineComponent({
  name: "CommandPanel",
  components: { IconGlyph },
  props: {
    state: {
      type: Object as PropType<GameState>,
      required: true,
    },
    actions: {
      type: Array as PropType<readonly ActionDefinition[]>,
      required: true,
    },
    selectedRegion: {
      type: Object as PropType<Region | null>,
      default: null,
    },
    selectedEvent: {
      type: Object as PropType<ActiveEvent | null>,
      default: null,
    },
    tutorialStep: {
      type: Object as PropType<TutorialStep | null>,
      default: null,
    },
    aiSpeedLabel: {
      type: String,
      required: true,
    },
    humanTurn: {
      type: Boolean,
      required: true,
    },
    aiVsAi: {
      type: Boolean,
      required: true,
    },
  },
  emits: {
    selectAction: (_actionId: ActionId) => true,
    commit: () => true,
    toggleAutoplay: () => true,
    cycleSpeed: () => true,
  },
  setup(props, { emit }) {
    const canCommit = computed(
      () =>
        Boolean(props.state.selectedActionId) &&
        !props.state.locked &&
        props.humanTurn,
    );

    function actionDisabled(action: ActionDefinition): boolean {
      const available =
        props.state.activeSide === "blue"
          ? props.state.assets[
              action.asset as keyof typeof props.state.assets
            ]
          : props.state.offenseAssets[
              action.asset as keyof typeof props.state.offenseAssets
            ];
      return (
        !props.selectedRegion ||
        available === undefined ||
        available < action.amount ||
        !props.humanTurn
      );
    }

    return {
      canCommit,
      actionDisabled,
      selectAction: (actionId: ActionId) => emit("selectAction", actionId),
      commit: () => emit("commit"),
      toggleAutoplay: () => emit("toggleAutoplay"),
      cycleSpeed: () => emit("cycleSpeed"),
    };
  },
});
