<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";

import { bootLines } from "@/game/data";

const emit = defineEmits<{
  enter: [];
}>();

const visibleLines = ref<string[]>([]);
const ready = ref(false);
let lineIndex = 0;

const timer = setInterval(() => {
  const line = bootLines[lineIndex];
  if (line !== undefined) {
    visibleLines.value.push(line);
    lineIndex += 1;
  }
  if (lineIndex >= bootLines.length) {
    clearInterval(timer);
    ready.value = true;
  }
}, 110);

onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <section class="boot-screen">
    <div class="boot-log" aria-live="polite">
      {{ visibleLines.join("\n") }}
    </div>
    <button
      v-if="ready"
      class="terminal-button"
      type="button"
      @click="emit('enter')"
    >
      [ ENTER SIMULATION ]
    </button>
  </section>
</template>
