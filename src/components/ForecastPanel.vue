<script setup lang="ts">
import { computed } from "vue";

import { clamp } from "@/game/engine";
import type { GameState } from "@/game/types";

const props = defineProps<{
  state: GameState;
}>();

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
</script>

<template>
  <section class="panel forecast-panel">
    <h2>WOPR ASSESSMENT</h2>
    <div class="forecast">
      <p><strong>{{ assessment }}</strong></p>
      <p>
        UNRESOLVED REPORTS: {{ unresolved }}<br>
        CONFIRMED CLOSURES: {{ state.resolved }}<br>
        FALSE-ALARM COSTS: {{ state.falseAlarms }}
      </p>
      <p>PROJECTED NEXT-CYCLE MEDICAL LOAD: {{ projectedMedicalLoad }}%</p>
      <p>
        ACTIVE PHASE:
        <strong>{{ state.activeSide === "red" ? "RED OFFENSE" : "BLUE DEFENSE" }}</strong>
      </p>
      <p v-if="state.mode === 'exercise'">
        <strong>
          DOCTRINE BALANCE:
          {{ state.defenseScore >= state.redScore ? "DEFENSE ADVANTAGE" : "RED CELL ADVANTAGE" }}
        </strong><br>
        DEFENSE {{ Math.round(state.defenseScore) }} // RED CELL {{ Math.round(state.redScore) }}
      </p>
      <p v-if="state.mode !== 'exercise'">
        INSTRUCTION MODE: Only the highlighted input is accepted. Each choice
        demonstrates one model tradeoff.
      </p>
      <p>
        MODEL NOTE: Early protective action reduces loss. Poorly targeted action
        consumes the capacity required for later events.
      </p>
    </div>
  </section>
</template>
