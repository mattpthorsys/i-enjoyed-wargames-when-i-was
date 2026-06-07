<script setup lang="ts">
defineProps<{
  clock: string;
  phase: string;
}>();
</script>

<template>
  <header class="topbar">
    <div>
      <span class="eyebrow">WOPR STRATEGIC SIMULATION GROUP</span>
      <h1>THEATERWIDE BIO-TOXIC &amp; CHEMICAL WARFARE</h1>
    </div>
    <div class="clockbox">
      <span>{{ clock }}</span>
      <span class="phase-label">{{ phase }}</span>
    </div>
  </header>
</template>
