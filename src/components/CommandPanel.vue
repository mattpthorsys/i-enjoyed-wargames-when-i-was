<script setup lang="ts">
import { computed } from "vue";

import type {
  ActionId,
  ActiveEvent,
  DefenseActionDefinition,
  GameState,
  OffenseActionDefinition,
  Region,
  TutorialStep,
} from "@/game/types";

const props = defineProps<{
  state: GameState;
  actions: readonly (DefenseActionDefinition | OffenseActionDefinition)[];
  selectedRegion: Region | null;
  selectedEvent: ActiveEvent | null;
  tutorialStep: TutorialStep | null;
  aiSpeedLabel: string;
  humanTurn: boolean;
  aiVsAi: boolean;
}>();

const emit = defineEmits<{
  selectAction: [actionId: ActionId];
  commit: [];
  toggleAutoplay: [];
  cycleSpeed: [];
}>();

const canCommit = computed(
  () =>
    Boolean(props.state.selectedActionId) &&
    !props.state.locked &&
    props.humanTurn,
);

function actionDisabled(
  action: DefenseActionDefinition | OffenseActionDefinition,
): boolean {
  const available =
    props.state.activeSide === "blue"
      ? props.state.assets[action.asset as keyof typeof props.state.assets]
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
</script>

<template>
  <aside class="panel command-panel" :class="`${state.activeSide}-command`">
    <h2>
      {{ state.activeSide === "red" ? "RED OFFENSIVE COMMAND" : "BLUE DEFENSIVE COMMAND" }}
    </h2>
    <div class="phase-strip" :class="state.activeSide">
      {{ state.activeSide === "red" ? "SELECT ABSTRACT PRESSURE" : "SELECT PROTECTIVE RESPONSE" }}
    </div>
    <h2 class="sector-title">
      {{ selectedRegion ? `${selectedRegion.code} // ${selectedRegion.name}` : "NO SECTOR SELECTED" }}
    </h2>
    <div class="sector-readout">
      <template v-if="selectedRegion">
        <div class="readout-grid">
          <span>POPULATION</span><span>{{ selectedRegion.populationMillions.toFixed(1) }}M</span>
          <span>DENSITY</span><span>{{ selectedRegion.density }}</span>
          <span>ATMOSPHERE</span><span>{{ selectedRegion.weather }}</span>
          <span>INDICATOR</span><span>{{ selectedEvent ? "ACTIVE" : "NONE" }}</span>
          <span>CONFIDENCE</span><span>{{ selectedEvent ? `${selectedEvent.confidence}%` : "--" }}</span>
          <span>EVENT AGE</span><span>{{ selectedEvent ? `${selectedEvent.age} CYCLES` : "--" }}</span>
        </div>
        <p :class="{ dim: !selectedEvent }" class="sector-signal">
          {{ selectedEvent?.signal ?? (
            state.activeSide === "red"
              ? "No current event. Sector is available for an abstract exercise order."
              : "No current report. Absence of a report is not evidence of safety."
          ) }}
        </p>
      </template>
      <template v-else>
        <p>Select a sector on the map.</p>
        <p class="dim">Keys [1]-[6] select sectors.</p>
      </template>
    </div>

    <h2 class="subhead">{{ state.activeSide === "red" ? "OFFENSIVE OPTIONS" : "DEFENSIVE OPTIONS" }}</h2>
    <div class="actions">
      <button
        v-for="action in actions"
        :key="action.id"
        class="action"
        :class="{
          selected: state.selectedActionId === action.id,
          'tutorial-target': state.mode !== 'exercise' && tutorialStep?.type === 'action' && tutorialStep.target === action.id,
        }"
        type="button"
        :data-action="action.id"
        :disabled="actionDisabled(action)"
        @click="emit('selectAction', action.id)"
      >
        <b>[{{ action.key }}] {{ action.name }}</b><br>{{ action.costLabel }}
        <small v-if="'description' in action">{{ action.description }}</small>
      </button>
    </div>

    <button
      v-if="!aiVsAi"
      class="commit-button"
      :class="{ 'tutorial-target': state.mode !== 'exercise' && tutorialStep?.type === 'commit' }"
      type="button"
      :disabled="!canCommit"
      @click="emit('commit')"
    >
      COMMIT {{ state.activeSide === "red" ? "RED" : "BLUE" }} ORDER [ENTER]
    </button>

    <div v-else class="spectator-controls">
      <button class="terminal-button" type="button" @click="emit('toggleAutoplay')">
        {{ state.autoplay ? "[ PAUSE ]" : "[ RESUME ]" }}
      </button>
      <button class="terminal-button" type="button" @click="emit('cycleSpeed')">
        SPEED: {{ aiSpeedLabel }}
      </button>
    </div>

    <div class="hotkeys">
      <span>[1-6] SECTOR</span><span>[Q-Y] ORDER</span><span>[H] HELP</span><span>[M] MODES</span>
    </div>
  </aside>
</template>
