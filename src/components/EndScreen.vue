<script setup lang="ts">
import AfterActionLedger from "@/components/AfterActionLedger.vue";
import type {
  EndAssessment,
  GameState,
  TurnHistoryEntry,
} from "@/game/types";

defineProps<{
  state: GameState;
  assessment: EndAssessment;
  history: readonly TurnHistoryEntry[];
}>();

const emit = defineEmits<{
  replay: [];
  modes: [];
}>();

function formatNumber(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString("en-US");
}
</script>

<template>
  <section class="end-screen">
    <p class="eyebrow">SIMULATION TERMINATED</p>
    <h2>{{ assessment.title }}</h2>
    <div class="end-stats">
      <div class="final-stat"><span>SURVIVAL</span><strong>{{ assessment.survival.toFixed(2) }}%</strong></div>
      <div class="final-stat"><span>CASUALTIES</span><strong>{{ formatNumber(state.casualties) }}</strong></div>
      <div class="final-stat"><span>PUBLIC ORDER</span><strong>{{ Math.round(state.order) }}%</strong></div>
      <div class="final-stat">
        <span>{{ state.mode === "exercise" ? "SCORE D / R" : "EVENTS CLOSED" }}</span>
        <strong>
          {{ state.mode === "exercise"
            ? `${Math.round(state.defenseScore)} / ${Math.round(state.redScore)}`
            : state.resolved }}
        </strong>
      </div>
    </div>
    <div class="end-analysis">
      <p>{{ assessment.analysis }}</p>
      <p class="dim">
        The scenario was fictional. The governing lesson is not: uncertainty,
        preparation, clear public communication, and resilient health systems
        determine outcomes before a crisis begins.
      </p>
    </div>
    <AfterActionLedger :entries="history" />
    <div class="end-buttons">
      <button class="terminal-button" type="button" @click="emit('replay')">[ REPEAT PROGRAM ]</button>
      <button class="terminal-button" type="button" @click="emit('modes')">[ SELECT NEW PROGRAM ]</button>
    </div>
  </section>
</template>
