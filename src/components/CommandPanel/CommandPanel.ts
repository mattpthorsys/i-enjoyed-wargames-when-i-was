import { computed, defineComponent, ref, type PropType } from "vue";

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

    function showActionHelp(event: MouseEvent, action: ActionDefinition): void {
      const title = `${action.name} [${action.key}]`;
      const content = action.description || "Advances the cycle without consuming a defensive asset.";
      
      const x = Math.min(event.clientX, window.innerWidth - 300);
      const y = Math.min(event.clientY, window.innerHeight - 200);
      
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function showCommitHelp(event: MouseEvent): void {
      const sideText = props.state.activeSide.toUpperCase();
      const title = `COMMIT ${sideText} ORDER`;
      const content = `Finalizes and executes the selected order, advancing the simulation by one cycle.`;
      
      const x = Math.min(event.clientX, window.innerWidth - 300);
      const y = Math.min(event.clientY, window.innerHeight - 200);
      
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function showAutoplayHelp(event: MouseEvent): void {
      const title = "AUTOPLAY CONTROLLER";
      const content = props.state.autoplay
        ? "Pause the simulation. When paused, you can manually inspect coordinates and step through cycles."
        : "Resume autonomous execution. WOPR-BLUE and WOPR-RED will automatically execute their doctrines in turn.";
      
      const x = Math.min(event.clientX, window.innerWidth - 300);
      const y = Math.min(event.clientY, window.innerHeight - 200);
      
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function showSpeedHelp(event: MouseEvent): void {
      const title = "SIMULATION PACING SPEED";
      const content = "Cycles the AI action delay (1X = 1.5s, 2X = 0.8s, 4X = 0.42s). Currently configured speed: " + props.aiSpeedLabel + ".";
      
      const x = Math.min(event.clientX, window.innerWidth - 300);
      const y = Math.min(event.clientY, window.innerHeight - 200);
      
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
    };
  },
});
