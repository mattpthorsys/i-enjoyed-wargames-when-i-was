<script setup lang="ts">
import { computed } from "vue";

import { INITIAL_POPULATION } from "@/game/data";
import type { GameState, ProgramDefinition } from "@/game/types";

const props = defineProps<{
  state: GameState;
  program: ProgramDefinition;
  contest: boolean;
}>();

const survival = computed(
  () => (props.state.population / INITIAL_POPULATION) * 100,
);

const assetRows = computed(() => [
  { label: "FIELD SENSOR PKG", value: props.state.assets.sensors },
  { label: "MEDICAL TEAMS", value: props.state.assets.medical },
  { label: "DECON UNITS", value: props.state.assets.decon },
  { label: "PUBLIC TRUST", value: props.state.assets.trust },
]);
</script>

<template>
  <aside class="panel status-panel">
    <h2>THEATER STATUS</h2>
    <div class="meter-row"><span>PROGRAM</span><strong>{{ program.name }}</strong></div>
    <div class="meter-row">
      <span>ACTIVE SEAT</span>
      <strong :class="state.activeSide">{{ state.activeSide === "red" ? "RED OFFENSE" : "BLUE DEFENSE" }}</strong>
    </div>
    <div class="meter-row"><span>POPULATION</span><strong>{{ (state.population / 1e6).toFixed(2) }}M</strong></div>
    <div class="meter-row"><span>SURVIVAL PROJ.</span><strong>{{ survival.toFixed(2) }}%</strong></div>
    <div class="meter-row"><span>PUBLIC ORDER</span><strong>{{ Math.round(state.order) }}%</strong></div>
    <div class="meter-row"><span>MEDICAL LOAD</span><strong>{{ String(Math.round(state.medicalLoad)).padStart(2, "0") }}%</strong></div>
    <div class="meter-row"><span>INTEL CONF.</span><strong>{{ Math.round(state.intel) }}%</strong></div>
    <div class="meter-row"><span>ESCALATION</span><strong>DEFCON {{ state.escalation }}</strong></div>

    <h2 class="subhead">AVAILABLE ASSETS</h2>
    <div class="assets">
      <div
        v-for="asset in assetRows"
        :key="asset.label"
        class="asset"
        :class="{ empty: asset.value < 1 }"
      >
        <span>{{ asset.label }}</span><span>{{ Math.floor(asset.value) }}</span>
      </div>
    </div>

    <template v-if="state.activeSide === 'red' || state.mode === 'exercise' || state.mode === 'offenseTutorial'">
      <h2 class="subhead red-heading">RED CELL ASSETS</h2>
      <div class="assets red-assets">
        <div class="asset"><span>INITIATIVE</span><span>{{ Math.floor(state.offenseAssets.initiative) }}</span></div>
        <div class="asset"><span>MODEL INTEL</span><span>{{ Math.floor(state.offenseAssets.intelligence) }}</span></div>
        <div class="asset"><span>CONCEALMENT</span><span>{{ Math.floor(state.offenseAssets.concealment) }}</span></div>
        <div class="asset"><span>ATTRIBUTION</span><span>{{ Math.round(state.attribution) }}%</span></div>
      </div>
    </template>

    <div v-if="contest" class="opponent-panel">
      <h2 class="subhead">DOCTRINE CONTEST</h2>
      <div class="score-line"><span>DEFENSE</span><strong>{{ String(Math.round(state.defenseScore)).padStart(3, "0") }}</strong></div>
      <div class="score-line"><span>RED CELL</span><strong>{{ String(Math.round(state.redScore)).padStart(3, "0") }}</strong></div>
      <p class="doctrine">{{ state.opponentStatus }}</p>
    </div>

    <div v-else>
      <h2 class="subhead">OPERATING PRINCIPLE</h2>
      <p class="doctrine">
        You cannot stop every event. You can reduce uncertainty, protect populations,
        and avoid making the crisis worse.
      </p>
    </div>
  </aside>
</template>
