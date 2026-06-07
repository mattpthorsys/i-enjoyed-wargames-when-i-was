<script setup lang="ts">
import { computed, ref } from "vue";

import type { TurnHistoryEntry } from "@/game/types";

const props = defineProps<{
  entries: readonly TurnHistoryEntry[];
}>();

const selectedId = ref(props.entries.at(-1)?.id ?? null);
const selectedEntry = computed(
  () =>
    props.entries.find((entry) => entry.id === selectedId.value) ??
    props.entries.at(-1) ??
    null,
);

function formatNumber(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString("en-US");
}

function actorLabel(entry: TurnHistoryEntry): string {
  if (entry.actor === "red") return "RED CELL";
  if (entry.actor === "blue") return "BLUE COMMAND";
  return "WOPR RESOLUTION";
}
</script>

<template>
  <section class="after-action-ledger">
    <div class="ledger-heading">
      <div>
        <p class="eyebrow">COMPLETE COMMAND RECORD</p>
        <h2>BLOW-BY-BLOW LEDGER</h2>
      </div>
      <span>{{ entries.length }} RECORDED EVENTS</span>
    </div>

    <div v-if="entries.length" class="ledger-grid">
      <div class="history-list" role="list" aria-label="Command history">
        <button
          v-for="entry in entries"
          :key="entry.id"
          class="history-entry"
          :class="[entry.actor, { selected: selectedId === entry.id }]"
          type="button"
          role="listitem"
          :data-history-id="entry.id"
          @click="selectedId = entry.id"
        >
          <span class="history-sequence">
            #{{ String(entry.sequence).padStart(2, "0") }}
            // CYCLE {{ String(entry.cycle).padStart(2, "0") }}
          </span>
          <strong>{{ actorLabel(entry) }}</strong>
          <span>{{ entry.action }}{{ entry.regionCode ? ` // ${entry.regionCode}` : "" }}</span>
          <small>{{ entry.result }}</small>
        </button>
      </div>

      <article v-if="selectedEntry" class="history-inspector" :class="selectedEntry.actor">
        <div class="inspector-head">
          <div>
            <span class="mode-code">MOMENT #{{ String(selectedEntry.sequence).padStart(2, "0") }}</span>
            <h3>{{ actorLabel(selectedEntry) }}</h3>
          </div>
          <span>CYCLE {{ String(selectedEntry.cycle).padStart(2, "0") }}</span>
        </div>

        <div class="inspector-context">
          <span>CONTROLLER</span><strong>{{ selectedEntry.controller }}</strong>
          <span>DOCTRINE</span><strong>{{ selectedEntry.doctrine }}</strong>
          <span>ORDER</span><strong>{{ selectedEntry.action }}</strong>
          <span>SECTOR</span><strong>{{ selectedEntry.regionCode ?? "THEATERWIDE" }}</strong>
        </div>

        <p class="inspector-result">{{ selectedEntry.result }}</p>
        <ul v-if="selectedEntry.details.length" class="history-details">
          <li v-for="detail in selectedEntry.details" :key="detail">{{ detail }}</li>
        </ul>

        <div v-if="selectedEntry.actor === 'blue'" class="snapshot-grid">
          <div><span>DEFENSE SCORE</span><strong>{{ Math.round(selectedEntry.snapshot.defenseScore) }}</strong></div>
          <div><span>PUBLIC ORDER</span><strong>{{ Math.round(selectedEntry.snapshot.order) }}%</strong></div>
          <div><span>MEDICAL LOAD</span><strong>{{ Math.round(selectedEntry.snapshot.medicalLoad) }}%</strong></div>
          <div><span>INTEL CONF.</span><strong>{{ Math.round(selectedEntry.snapshot.intel) }}%</strong></div>
          <div><span>SENSORS</span><strong>{{ Math.floor(selectedEntry.snapshot.sensors) }}</strong></div>
          <div><span>MEDICAL TEAMS</span><strong>{{ Math.floor(selectedEntry.snapshot.medicalTeams) }}</strong></div>
          <div><span>DECON UNITS</span><strong>{{ Math.floor(selectedEntry.snapshot.deconUnits) }}</strong></div>
          <div><span>PUBLIC TRUST</span><strong>{{ Math.floor(selectedEntry.snapshot.publicTrust) }}</strong></div>
        </div>

        <div v-else-if="selectedEntry.actor === 'red'" class="snapshot-grid">
          <div><span>RED SCORE</span><strong>{{ Math.round(selectedEntry.snapshot.redScore) }}</strong></div>
          <div><span>INITIATIVE</span><strong>{{ Math.floor(selectedEntry.snapshot.initiative) }}</strong></div>
          <div><span>MODEL INTEL</span><strong>{{ Math.floor(selectedEntry.snapshot.modelIntelligence) }}</strong></div>
          <div><span>CONCEALMENT</span><strong>{{ Math.floor(selectedEntry.snapshot.concealment) }}</strong></div>
          <div><span>ATTRIBUTION</span><strong>{{ Math.round(selectedEntry.snapshot.attribution) }}%</strong></div>
          <div><span>ESCALATION</span><strong>DEFCON {{ selectedEntry.snapshot.escalation }}</strong></div>
          <div><span>ACTIVE EVENTS</span><strong>{{ selectedEntry.snapshot.activeEvents }}</strong></div>
          <div><span>DEFENSE SCORE</span><strong>{{ Math.round(selectedEntry.snapshot.defenseScore) }}</strong></div>
        </div>

        <div v-else class="snapshot-grid">
          <div><span>POPULATION</span><strong>{{ (selectedEntry.snapshot.population / 1e6).toFixed(2) }}M</strong></div>
          <div><span>CASUALTIES</span><strong>{{ formatNumber(selectedEntry.snapshot.casualties) }}</strong></div>
          <div><span>PUBLIC ORDER</span><strong>{{ Math.round(selectedEntry.snapshot.order) }}%</strong></div>
          <div><span>MEDICAL LOAD</span><strong>{{ Math.round(selectedEntry.snapshot.medicalLoad) }}%</strong></div>
          <div><span>BLUE SCORE</span><strong>{{ Math.round(selectedEntry.snapshot.defenseScore) }}</strong></div>
          <div><span>RED SCORE</span><strong>{{ Math.round(selectedEntry.snapshot.redScore) }}</strong></div>
          <div><span>ACTIVE EVENTS</span><strong>{{ selectedEntry.snapshot.activeEvents }}</strong></div>
          <div><span>EVENTS CLOSED</span><strong>{{ selectedEntry.snapshot.resolvedEvents }}</strong></div>
        </div>

        <div class="theater-footnote">
          THEATER AT THIS MOMENT // POPULATION
          {{ (selectedEntry.snapshot.population / 1e6).toFixed(2) }}M //
          CASUALTIES {{ formatNumber(selectedEntry.snapshot.casualties) }}
        </div>
      </article>
    </div>

    <p v-else class="dim">No player orders were recorded.</p>
  </section>
</template>
