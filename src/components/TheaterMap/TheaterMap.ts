import { computed, defineComponent, ref, type PropType } from "vue";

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

    const zoomLevel = ref(1.0);
    const translateX = ref(0);
    const translateY = ref(0);
    const isDragging = ref(false);
    const startX = ref(0);
    const startY = ref(0);
    const isZoomed = computed(() => zoomLevel.value > 1.001);

    function clampTranslations(): void {
      if (!isZoomed.value) {
        translateX.value = 0;
        translateY.value = 0;
        return;
      }
      const maxW = (zoomLevel.value - 1) * 450;
      const maxH = (zoomLevel.value - 1) * 280;
      translateX.value = Math.max(-maxW, Math.min(maxW, translateX.value));
      translateY.value = Math.max(-maxH, Math.min(maxH, translateY.value));
    }

    function handleWheel(event: WheelEvent): void {
      const zoomFactor = 0.12;
      const nextZoom =
        event.deltaY < 0
          ? zoomLevel.value + zoomFactor
          : zoomLevel.value - zoomFactor;
      const clampedZoom = Math.min(4, Math.max(1, nextZoom));
      if (clampedZoom === zoomLevel.value) return;
      event.preventDefault();
      setZoom(clampedZoom);
    }

    function handleMouseDown(event: MouseEvent): void {
      if (
        !isZoomed.value ||
        event.button !== 0 ||
        (event.target as Element | null)?.closest(".region")
      ) {
        return;
      }
      isDragging.value = true;
      startX.value = event.clientX - translateX.value;
      startY.value = event.clientY - translateY.value;
    }

    function handleMouseMove(event: MouseEvent): void {
      if (!isDragging.value) return;
      translateX.value = event.clientX - startX.value;
      translateY.value = event.clientY - startY.value;
      clampTranslations();
    }

    function handleMouseUp(): void {
      isDragging.value = false;
    }

    function setZoom(value: number): void {
      zoomLevel.value = Math.min(4, Math.max(1, value));
      clampTranslations();
    }

    function zoomIn(): void {
      setZoom(zoomLevel.value + 0.25);
    }

    function zoomOut(): void {
      setZoom(zoomLevel.value - 0.25);
    }

    function resetView(): void {
      zoomLevel.value = 1;
      translateX.value = 0;
      translateY.value = 0;
      isDragging.value = false;
    }

    const zoomStyle = computed(() => {
      return {
        transform: `translate(${translateX.value}px, ${translateY.value}px) scale(${zoomLevel.value})`,
        transformOrigin: "center center",
        transition: isDragging.value ? "none" : "transform 0.12s ease-out",
      };
    });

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
      zoomLevel,
      isZoomed,
      zoomStyle,
      isDragging,
      handleWheel,
      handleMouseDown,
      handleMouseMove,
      handleMouseUp,
      zoomIn,
      zoomOut,
      resetView,
      eventForRegion,
      isCriticalRegion,
      effectStyle,
      selectRegion: (regionId: string) =>
        emit("selectRegion", regionId),
    };
  },
});
