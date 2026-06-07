<script setup lang="ts">
import type { LogEntry } from "@/game/types";

defineProps<{
  logs: readonly LogEntry[];
}>();
</script>

<template>
  <section class="panel event-panel">
    <h2>INTELLIGENCE TRAFFIC</h2>
    <div class="event-log" aria-live="polite">
      <div
        v-for="entry in logs"
        :key="entry.id"
        class="log-row"
        :class="entry.level"
      >
        <span>{{ entry.day }}</span>
        <span class="source">{{ entry.source }}</span>
        <span>{{ entry.message }}</span>
      </div>
    </div>
  </section>
</template>
