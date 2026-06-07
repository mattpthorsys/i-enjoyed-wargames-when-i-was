import { computed, defineComponent, ref, type PropType } from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import { defenseActions, regions } from "@/game/data";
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
    queueContingency: () => true,
    cancelContingency: () => true,
  },
  setup(props, { emit }) {
    const canCommit = computed(
      () =>
        Boolean(props.state.selectedActionId) &&
        !props.state.locked &&
        props.humanTurn,
    );
    const canQueueContingency = computed(
      () =>
        props.state.mode === "exercise" &&
        props.state.activeSide === "blue" &&
        props.humanTurn &&
        Boolean(props.state.selectedRegionId) &&
        Boolean(props.state.selectedActionId) &&
        props.state.selectedActionId !== "hold",
    );
    const contingencyLabel = computed(() => {
      const contingency = props.state.contingency;
      if (!contingency) return "";
      const action = defenseActions.find(
        (candidate) => candidate.id === contingency.actionId,
      );
      const region = regions.find(
        (candidate) => candidate.id === contingency.regionId,
      );
      return `${action?.name ?? contingency.actionId} // ${region?.code ?? contingency.regionId} // CONF >= ${contingency.minimumConfidence}%`;
    });

    const contextMenu = ref<{
      x: number;
      y: number;
      show: boolean;
      title: string;
      content: string;
    } | null>(null);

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

    function contextPosition(event: Event): { x: number; y: number } {
      const target =
        event.currentTarget instanceof HTMLElement
          ? event.currentTarget.getBoundingClientRect()
          : null;
      const pointerX =
        event instanceof MouseEvent && event.clientX > 0
          ? event.clientX
          : (target?.right ?? window.innerWidth / 2);
      const pointerY =
        event instanceof MouseEvent && event.clientY > 0
          ? event.clientY
          : (target?.bottom ?? window.innerHeight / 2);
      return {
        x: Math.max(8, Math.min(pointerX, window.innerWidth - 308)),
        y: Math.max(8, Math.min(pointerY, window.innerHeight - 208)),
      };
    }

    function showActionHelp(event: Event, action: ActionDefinition): void {
      const title = `${action.name} [${action.key}]`;
      const content = action.description;
      const { x, y } = contextPosition(event);
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function showCommitHelp(event: Event): void {
      const sideText = props.state.activeSide.toUpperCase();
      const title = `COMMIT ${sideText} ORDER`;
      const content =
        props.state.activeSide === "red"
          ? "Executes the selected Red order, then passes command to Blue for its response."
          : "Executes the selected Blue order. The cycle then resolves and consequence totals are calculated.";
      const { x, y } = contextPosition(event);
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function showAutoplayHelp(event: Event): void {
      const title = "AUTOPLAY CONTROLLER";
      const content = props.state.autoplay
        ? "Pause autonomous execution so the current map, traffic, and status can be inspected."
        : "Resume autonomous execution. WOPR-BLUE and WOPR-RED will automatically execute their doctrines in turn.";
      const { x, y } = contextPosition(event);
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function showSpeedHelp(event: Event): void {
      const title = "SIMULATION PACING SPEED";
      const content = "Cycles the AI action delay (1X = 1.5s, 2X = 0.8s, 4X = 0.42s). Currently configured speed: " + props.aiSpeedLabel + ".";
      
      const { x, y } = contextPosition(event);
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function closeContextMenu(): void {
      contextMenu.value = null;
    }

    return {
      canCommit,
      canQueueContingency,
      contingencyLabel,
      contextMenu,
      actionDisabled,
      showActionHelp,
      showCommitHelp,
      showAutoplayHelp,
      showSpeedHelp,
      closeContextMenu,
      selectAction: (actionId: ActionId) => emit("selectAction", actionId),
      commit: () => emit("commit"),
      toggleAutoplay: () => emit("toggleAutoplay"),
      cycleSpeed: () => emit("cycleSpeed"),
      queueContingency: () => emit("queueContingency"),
      cancelContingency: () => emit("cancelContingency"),
    };
  },
});
