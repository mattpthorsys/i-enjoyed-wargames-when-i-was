<script setup lang="ts">
import { computed } from "vue";

import { regions } from "@/game/data";
import type {
  ActiveEvent,
  GameMode,
  Side,
  TutorialStep,
} from "@/game/types";

const props = defineProps<{
  cycle: number;
  maxCycles: number;
  mode: GameMode;
  activeSide: Side;
  events: ActiveEvent[];
  selectedRegionId: string | null;
  tutorialStep: TutorialStep | null;
  tutorialStepNumber: number;
  flashMessage: string;
}>();

const emit = defineEmits<{
  selectRegion: [regionId: string];
}>();

const tutorialWaiting = computed(
  () => props.mode === "offenseTutorial" && props.activeSide === "blue",
);

const routes = computed(() =>
  regions.map((region, index) => {
    const nextRegion = regions[(index + 1) % regions.length];
    return nextRegion
      ? `M${region.x} ${region.y} L${nextRegion.x} ${nextRegion.y}`
      : "";
  }),
);

function eventForRegion(regionId: string): ActiveEvent | undefined {
  return props.events.find((event) => event.regionId === regionId);
}
</script>

<template>
  <section class="map-wrap">
    <div class="map-header">
      <span>CONTINENTAL OPERATIONS DISPLAY // FICTIONAL GEOGRAPHY</span>
      <span>CYCLE {{ String(cycle).padStart(2, "0") }} / {{ maxCycles }}</span>
    </div>
    <svg
      class="theater-map"
      viewBox="0 0 900 560"
      role="img"
      aria-label="Fictional theater operations map"
    >
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <pattern id="grid" width="45" height="40" patternUnits="userSpaceOnUse">
          <path d="M 45 0 L 0 0 0 40" fill="none" stroke="currentColor" stroke-width=".45" opacity=".22" />
        </pattern>
      </defs>
      <rect width="900" height="560" fill="url(#grid)" />
      <g class="coastlines">
        <path d="M28 91 L93 49 181 60 224 31 328 47 392 97 450 105 507 76 579 82 635 43 755 54 857 116 875 199 826 244 840 318 788 390 692 409 631 486 518 518 431 490 365 520 281 469 193 452 137 387 63 352 44 266 74 207 Z" />
        <path d="M192 103 L266 86 322 121 301 174 221 181 169 144 Z" />
        <path d="M546 145 L648 116 731 151 754 225 699 271 589 250 523 198 Z" />
        <path d="M258 271 L354 222 459 251 471 348 390 416 291 389 234 330 Z" />
      </g>
      <g class="routes">
        <path v-for="route in routes" :key="route" :d="route" />
      </g>
      <g>
        <g
          v-for="(region, index) in regions"
          :key="region.id"
          class="region"
          :class="{
            selected: selectedRegionId === region.id,
            alert: Boolean(eventForRegion(region.id)),
            critical: Boolean(eventForRegion(region.id)?.severity && eventForRegion(region.id)!.severity >= 2 && eventForRegion(region.id)!.age >= 1),
            'tutorial-target': mode !== 'exercise' && !tutorialWaiting && tutorialStep?.type === 'region' && tutorialStep.target === region.id,
          }"
          :data-region="region.id"
          tabindex="0"
          role="button"
          :aria-label="region.name"
          @click="emit('selectRegion', region.id)"
          @keydown.enter="emit('selectRegion', region.id)"
          @keydown.space.prevent="emit('selectRegion', region.id)"
        >
          <circle class="alert-ring" :cx="region.x" :cy="region.y" r="15" />
          <circle class="ring" :cx="region.x" :cy="region.y" r="10" />
          <circle class="core" :cx="region.x" :cy="region.y" r="2.5" />
          <text class="label" :x="region.x + 16" :y="region.y - 3">{{ region.code }}</text>
          <text class="index" :x="region.x + 16" :y="region.y + 10">[{{ index + 1 }}]</text>
        </g>
      </g>
      <g class="sensor-sweep">
        <circle cx="450" cy="280" r="245" />
        <path d="M450 280 L450 35 A245 245 0 0 1 655 145 Z" />
      </g>
      <g class="map-legend">
        <text x="22" y="531">SENSOR FUSION: ACTIVE</text>
        <text x="878" y="531" text-anchor="end">PROJECTION IS NOT OBSERVATION</text>
      </g>
    </svg>

    <div v-if="flashMessage" class="flash-message">{{ flashMessage }}</div>

    <section v-if="mode !== 'exercise'" class="tutorial-panel" aria-live="polite">
      <div class="tutorial-head">
        <span>WOPR INSTRUCTOR</span>
        <span>
          {{ tutorialWaiting ? "BLUE RESPONSE" : tutorialStep ? `STEP ${tutorialStepNumber}` : "SEQUENCE COMPLETE" }}
        </span>
      </div>
      <p>
        {{
          tutorialWaiting
            ? "WOPR-BLUE is selecting a defensive response. Red Cell command resumes after cycle resolution."
            : tutorialStep?.text ?? "Final cycle resolving. WOPR is comparing your decisions with the instructional doctrine."
        }}
      </p>
    </section>
  </section>
</template>
