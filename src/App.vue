<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from "vue";

import BootScreen from "@/components/BootScreen.vue";
import CommandPanel from "@/components/CommandPanel.vue";
import EndScreen from "@/components/EndScreen.vue";
import ForecastPanel from "@/components/ForecastPanel.vue";
import HelpDialog from "@/components/HelpDialog.vue";
import IntelligencePanel from "@/components/IntelligencePanel.vue";
import ModeSelect from "@/components/ModeSelect.vue";
import ScenarioSetup from "@/components/ScenarioSetup.vue";
import StatusPanel from "@/components/StatusPanel.vue";
import TheaterMap from "@/components/TheaterMap.vue";
import TopBar from "@/components/TopBar.vue";
import { useGame } from "@/composables/useGame";

const game = useGame();

const clock = computed(
  () =>
    `D+${String(Math.floor((game.state.cycle - 1) / 4)).padStart(2, "0")}  ${String(
      (4 + game.state.cycle * 3) % 24,
    ).padStart(2, "0")}:20Z`,
);

const phase = computed(() => {
  if (game.screen.value === "boot") return "AWAITING AUTHORIZATION";
  if (game.screen.value === "modes") return "SELECT PROGRAM";
  if (game.screen.value === "setup") return "CONFIGURE EXERCISE";
  if (game.screen.value === "end") return "SIMULATION COMPLETE";
  return `${game.program.value.phase} // ${game.state.activeSide.toUpperCase()}`;
});

onMounted(() => document.addEventListener("keydown", game.handleKeydown));
onBeforeUnmount(() =>
  document.removeEventListener("keydown", game.handleKeydown),
);
</script>

<template>
  <div class="crt" aria-hidden="true" />
  <main id="app-shell">
    <TopBar :clock="clock" :phase="phase" />

    <BootScreen
      v-if="game.screen.value === 'boot'"
      @enter="game.showModeScreen"
    />
    <ModeSelect
      v-else-if="game.screen.value === 'modes'"
      @select="game.chooseProgram"
    />
    <ScenarioSetup
      v-else-if="game.screen.value === 'setup'"
      :config="game.setupConfig"
      @start="game.startConfiguredExercise"
      @back="game.showModeScreen"
    />
    <EndScreen
      v-else-if="game.screen.value === 'end'"
      :state="game.state"
      :assessment="game.assessment.value"
      :history="game.turnHistory.value"
      @replay="game.replay"
      @modes="game.showModeScreen"
    />

    <section
      v-else
      class="game-screen"
      :class="{
        'observe-mode': game.isAiVsAi.value,
        'red-phase': game.state.activeSide === 'red',
      }"
    >
      <StatusPanel
        :state="game.state"
        :program="game.program.value"
        :contest="game.isContest.value"
      />
      <TheaterMap
        :cycle="game.state.cycle"
        :max-cycles="game.state.maxCycles"
        :mode="game.state.mode"
        :active-side="game.state.activeSide"
        :events="game.state.activeEvents"
        :selected-region-id="game.state.selectedRegionId"
        :tutorial-step="game.tutorialStep.value"
        :tutorial-step-number="game.state.tutorialStep + 1"
        :flash-message="game.flashMessage.value"
        @select-region="game.selectRegion"
      />
      <CommandPanel
        :state="game.state"
        :actions="game.activeActions.value"
        :selected-region="game.selectedRegion.value"
        :selected-event="game.selectedEvent.value"
        :tutorial-step="game.tutorialStep.value"
        :ai-speed-label="game.aiSpeedLabel.value"
        :human-turn="game.isHumanTurn.value"
        :ai-vs-ai="game.isAiVsAi.value"
        @select-action="game.selectAction"
        @commit="game.commitOrder"
        @toggle-autoplay="game.toggleAutoplay"
        @cycle-speed="game.cycleAiSpeed"
      />
      <IntelligencePanel :logs="game.logs.value" />
      <ForecastPanel :state="game.state" />
    </section>
  </main>

  <HelpDialog
    :open="game.helpOpen.value"
    @close="game.helpOpen.value = false"
  />
</template>
