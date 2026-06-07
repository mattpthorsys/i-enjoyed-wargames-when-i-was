import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onMounted,
} from "vue";

import BootScreen from "@/components/BootScreen/BootScreen.vue";
import CommandPanel from "@/components/CommandPanel/CommandPanel.vue";
import EndScreen from "@/components/EndScreen/EndScreen.vue";
import ForecastPanel from "@/components/ForecastPanel/ForecastPanel.vue";
import HelpDialog from "@/components/HelpDialog/HelpDialog.vue";
import IntelligencePanel from "@/components/IntelligencePanel/IntelligencePanel.vue";
import ModeSelect from "@/components/ModeSelect/ModeSelect.vue";
import ScenarioSetup from "@/components/ScenarioSetup/ScenarioSetup.vue";
import StatusPanel from "@/components/StatusPanel/StatusPanel.vue";
import TheaterMap from "@/components/TheaterMap/TheaterMap.vue";
import TopBar from "@/components/TopBar/TopBar.vue";
import { useGame } from "@/composables/useGame";

export default defineComponent({
  name: "App",
  components: {
    BootScreen,
    CommandPanel,
    EndScreen,
    ForecastPanel,
    HelpDialog,
    IntelligencePanel,
    ModeSelect,
    ScenarioSetup,
    StatusPanel,
    TheaterMap,
    TopBar,
  },
  setup() {
    const game = useGame();
    const clock = computed(
      () =>
        `D+${String(Math.floor((game.state.cycle - 1) / 4)).padStart(2, "0")}  ${String(
          (4 + game.state.cycle * 3) % 24,
        ).padStart(2, "0")}:20Z`,
    );
    const phase = computed(() => {
      if (game.screen.value === "boot") {
        return "AWAITING AUTHORIZATION";
      }
      if (game.screen.value === "modes") return "SELECT PROGRAM";
      if (game.screen.value === "setup") return "CONFIGURE EXERCISE";
      if (game.screen.value === "end") return "SIMULATION COMPLETE";
      return `${game.program.value.phase} // ${game.state.activeSide.toUpperCase()}`;
    });

    onMounted(() =>
      document.addEventListener("keydown", game.handleKeydown),
    );
    onBeforeUnmount(() =>
      document.removeEventListener("keydown", game.handleKeydown),
    );

    return { game, clock, phase };
  },
});
