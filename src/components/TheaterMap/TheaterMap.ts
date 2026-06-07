import { computed, defineComponent, type PropType } from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import { regions } from "@/game/data";
import type {
  ActiveEvent,
  GameMode,
  IconName,
  Side,
  TutorialStep,
  VisualEffect,
} from "@/game/types";

export default defineComponent({
  name: "TheaterMap",
  components: { IconGlyph },
  props: {
    cycle: { type: Number, required: true },
    maxCycles: { type: Number, required: true },
    mode: {
      type: String as PropType<GameMode>,
      required: true,
    },
    activeSide: {
      type: String as PropType<Side>,
      required: true,
    },
    events: {
      type: Array as PropType<ActiveEvent[]>,
      required: true,
    },
    selectedRegionId: {
      type: String as PropType<string | null>,
      default: null,
    },
    tutorialStep: {
      type: Object as PropType<TutorialStep | null>,
      default: null,
    },
    tutorialStepNumber: { type: Number, required: true },
    flashMessage: { type: String, required: true },
    flashIcon: {
      type: String as PropType<IconName>,
      required: true,
    },
    effects: {
      type: Array as PropType<readonly VisualEffect[]>,
      required: true,
    },
  },
  emits: {
    selectRegion: (_regionId: string) => true,
  },
  setup(props, { emit }) {
    const tutorialWaiting = computed(
      () =>
        props.mode === "offenseTutorial" &&
        props.activeSide === "blue",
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

    function isCriticalRegion(regionId: string): boolean {
      const event = eventForRegion(regionId);
      return Boolean(event && event.severity >= 2 && event.age >= 1);
    }

    function effectStyle(effect: VisualEffect): Record<string, string> {
      const region = regions.find(
        (candidate) => candidate.id === effect.regionId,
      );
      return {
        left: `${((region?.x ?? 450) / 900) * 100}%`,
        top: `${((region?.y ?? 280) / 560) * 100}%`,
      };
    }

    return {
      regions,
      routes,
      tutorialWaiting,
      eventForRegion,
      isCriticalRegion,
      effectStyle,
      selectRegion: (regionId: string) =>
        emit("selectRegion", regionId),
    };
  },
});
