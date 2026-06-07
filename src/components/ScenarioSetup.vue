<script setup lang="ts">
import type {
  BlueDoctrine,
  ControllerType,
  RedDoctrine,
  ScenarioConfig,
  ScenarioProfile,
} from "@/game/types";

const props = defineProps<{
  config: ScenarioConfig;
}>();

const emit = defineEmits<{
  start: [config: ScenarioConfig];
  back: [];
}>();

const profiles: {
  id: ScenarioProfile;
  title: string;
  description: string;
}[] = [
  {
    id: "defense",
    title: "DEFENSE",
    description: "Blue is configurable. Red Cell is controlled by WOPR.",
  },
  {
    id: "offense",
    title: "OFFENSE",
    description: "Red is configurable. Blue defense is controlled by WOPR.",
  },
  {
    id: "both",
    title: "COMBINED",
    description: "Assign both seats independently, including AI against AI.",
  },
];

function setProfile(profile: ScenarioProfile): void {
  props.config.profile = profile;
  if (profile === "defense") props.config.redController = "ai";
  if (profile === "offense") props.config.blueController = "ai";
}

function setController(side: "blue" | "red", value: ControllerType): void {
  if (side === "blue") props.config.blueController = value;
  else props.config.redController = value;
}

function setBlueDoctrine(value: BlueDoctrine): void {
  props.config.blueDoctrine = value;
}

function setRedDoctrine(value: RedDoctrine): void {
  props.config.redDoctrine = value;
}
</script>

<template>
  <section class="setup-screen">
    <p class="eyebrow">EXERCISE CONFIGURATION</p>
    <h2>ASSIGN COMMAND AUTHORITY</h2>

    <div class="profile-grid">
      <button
        v-for="profile in profiles"
        :key="profile.id"
        class="setup-choice"
        :class="{ selected: config.profile === profile.id }"
        type="button"
        :data-profile="profile.id"
        @click="setProfile(profile.id)"
      >
        <strong>{{ profile.title }}</strong>
        <small>{{ profile.description }}</small>
      </button>
    </div>

    <div class="seat-grid">
      <section class="seat-card blue-seat">
        <span class="mode-code">BLUE COMMAND // DEFENSE</span>
        <h3>CONTROLLER</h3>
        <div class="segmented">
          <button
            type="button"
            data-seat="blue"
            data-controller="human"
            :class="{ selected: config.blueController === 'human' }"
            :disabled="config.profile === 'offense'"
            @click="setController('blue', 'human')"
          >HUMAN</button>
          <button
            type="button"
            data-seat="blue"
            data-controller="ai"
            :class="{ selected: config.blueController === 'ai' }"
            @click="setController('blue', 'ai')"
          >WOPR</button>
        </div>
        <h3>AI DOCTRINE</h3>
        <div class="segmented">
          <button
            type="button"
            :class="{ selected: config.blueDoctrine === 'evidence' }"
            @click="setBlueDoctrine('evidence')"
          >EVIDENCE-LED</button>
          <button
            type="button"
            :class="{ selected: config.blueDoctrine === 'protection' }"
            @click="setBlueDoctrine('protection')"
          >PROTECTION-FIRST</button>
        </div>
      </section>

      <section class="seat-card red-seat">
        <span class="mode-code">RED CELL // OFFENSE</span>
        <h3>CONTROLLER</h3>
        <div class="segmented">
          <button
            type="button"
            data-seat="red"
            data-controller="human"
            :class="{ selected: config.redController === 'human' }"
            :disabled="config.profile === 'defense'"
            @click="setController('red', 'human')"
          >HUMAN</button>
          <button
            type="button"
            data-seat="red"
            data-controller="ai"
            :class="{ selected: config.redController === 'ai' }"
            @click="setController('red', 'ai')"
          >WOPR</button>
        </div>
        <h3>AI DOCTRINE</h3>
        <div class="segmented">
          <button
            type="button"
            :class="{ selected: config.redDoctrine === 'deception' }"
            @click="setRedDoctrine('deception')"
          >DECEPTION</button>
          <button
            type="button"
            :class="{ selected: config.redDoctrine === 'pressure' }"
            @click="setRedDoctrine('pressure')"
          >PRESSURE</button>
        </div>
      </section>
    </div>

    <p class="mode-note">
      RED ORDERS ARE ABSTRACT EXERCISE VARIABLES. NO REAL AGENTS, DELIVERY,
      QUANTITIES, OR TARGET DATA ARE MODELLED.
    </p>
    <div class="setup-buttons">
      <button class="terminal-button" type="button" @click="emit('back')">[ BACK ]</button>
      <button class="terminal-button" data-start-exercise type="button" @click="emit('start', { ...config })">
        [ BEGIN EXERCISE ]
      </button>
    </div>
  </section>
</template>
