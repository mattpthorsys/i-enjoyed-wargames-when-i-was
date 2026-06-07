<script setup lang="ts">
defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <div v-if="open" class="dialog-backdrop" @click.self="emit('close')">
    <section class="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <h2 id="help-title">COMMAND REFERENCE</h2>
      <p>
        Choose a sector, choose one order, then commit. Each cycle represents an
        uncertain interval during a theaterwide emergency.
      </p>
      <dl>
        <dt>SAMPLE</dt><dd>Raises confidence. Slow, cheap, and often the difference between response and overreaction.</dd>
        <dt>MEDICAL</dt><dd>Reduces mortality where exposure is likely. Teams become unavailable for later cycles.</dd>
        <dt>SHELTER</dt><dd>Fast population protection. Repeated or false alerts damage order and trust.</dd>
        <dt>DECON</dt><dd>Limits persistent contamination at confirmed sites. Resource intensive.</dd>
        <dt>BROADCAST</dt><dd>Improves compliance when intelligence is sound. Ambiguous warnings can create panic.</dd>
        <dt>HOLD</dt><dd>Advances the cycle without consuming a defensive asset.</dd>
        <dt>PROBE</dt><dd>Improves the fictional Red Cell model without creating a theater event.</dd>
        <dt>FEINT</dt><dd>Tests whether Blue verifies ambiguous information before consuming capacity.</dd>
        <dt>PRESSURE</dt><dd>Adds abstract system stress. It contains no real mechanism or material model.</dd>
        <dt>CONCENTRATE</dt><dd>Raises exercise pressure, attribution, and escalation simultaneously.</dd>
        <dt>NOISE</dt><dd>Reduces confidence across existing fictional reports.</dd>
      </dl>
      <p class="warning">
        This simulation models protective decision-making only. All places,
        agents, quantities, and event mechanics are fictionalized.
      </p>
      <button class="terminal-button" type="button" @click="emit('close')">[ RETURN ]</button>
    </section>
  </div>
</template>
