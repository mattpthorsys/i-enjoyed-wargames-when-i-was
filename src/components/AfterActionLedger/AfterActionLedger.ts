import {
  computed,
  defineComponent,
  ref,
  type PropType,
} from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import type { TurnHistoryEntry } from "@/game/types";

export default defineComponent({
  name: "AfterActionLedger",
  components: { IconGlyph },
  props: {
    entries: {
      type: Array as PropType<readonly TurnHistoryEntry[]>,
      required: true,
    },
  },
  setup(props) {
    const selectedId = ref(props.entries.at(-1)?.id ?? null);
    const selectedEntry = computed(
      () =>
        props.entries.find((entry) => entry.id === selectedId.value) ??
        props.entries.at(-1) ??
        null,
    );

    const contextMenu = ref<{
      x: number;
      y: number;
      show: boolean;
      title: string;
      content: string;
    } | null>(null);

    function formatNumber(value: number): string {
      return Math.max(0, Math.round(value)).toLocaleString("en-US");
    }

    function actorLabel(entry: TurnHistoryEntry): string {
      if (entry.actor === "red") return "RED CELL";
      if (entry.actor === "blue") return "BLUE COMMAND";
      return "WOPR RESOLUTION";
    }

    function showEntryHelp(event: MouseEvent, entry: TurnHistoryEntry): void {
      const seqStr = String(entry.sequence).padStart(2, "0");
      const title = `LEDGER RECORD #${seqStr} (CYCLE ${entry.cycle})`;
      const actorName = actorLabel(entry);
      const actionName = entry.action;
      const sectorName = entry.regionCode ? `in sector ${entry.regionCode}` : "theaterwide";
      
      const content = `Simulation logs indicate ${actorName} initiated '${actionName}' ${sectorName}. Result: ${entry.result}. Click entry to display full detailed metrics and snapshot charts in the inspector.`;
      
      const x = Math.min(event.clientX, window.innerWidth - 300);
      const y = Math.min(event.clientY, window.innerHeight - 200);
      
      contextMenu.value = {
        x,
        y,
        show: true,
        title,
        content,
      };
    }

    function closeContextMenu(): void {
      contextMenu.value = null;
    }

    return {
      selectedId,
      selectedEntry,
      contextMenu,
      formatNumber,
      actorLabel,
      showEntryHelp,
      closeContextMenu,
    };
  },
});
