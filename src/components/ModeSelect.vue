<script setup lang="ts">
import { programs } from "@/game/data";
import type { GameMode } from "@/game/types";

const emit = defineEmits<{
  select: [mode: GameMode];
}>();

const modes = Object.entries(programs) as [GameMode, (typeof programs)[GameMode]][];
</script>

<template>
  <section class="mode-screen">
    <p class="eyebrow">SELECT PROGRAM</p>
    <h2>AVAILABLE THEATER PROJECTIONS</h2>
    <div class="mode-grid">
      <button
        v-for="[mode, program] in modes"
        :key="mode"
        class="mode-card"
        :class="{ recommended: mode === 'defenseTutorial' }"
        type="button"
        :data-mode="mode"
        @click="emit('select', mode)"
      >
        <span class="mode-code">{{ program.code }}</span>
        <strong>{{ program.shortName }}</strong>
        <small>{{ program.description }}</small>
      </button>
    </div>
    <p class="mode-note">
      ALL AGENTS, LOCATIONS, AND HOSTILE ACTIONS ARE ABSTRACT SIMULATION VARIABLES.
    </p>
  </section>
</template>
