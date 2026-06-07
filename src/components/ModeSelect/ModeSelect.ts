import { defineComponent } from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import { programs } from "@/game/data";
import type { GameMode, IconName } from "@/game/types";

const modes = Object.entries(programs) as [
  GameMode,
  (typeof programs)[GameMode],
][];
const modeIcons: Record<GameMode, IconName> = {
  defenseTutorial: "defense",
  offenseTutorial: "offense",
  exercise: "combined",
};

export default defineComponent({
  name: "ModeSelect",
  components: { IconGlyph },
  emits: {
    select: (_mode: GameMode) => true,
  },
  setup(_props, { emit }) {
    return {
      modes,
      modeIcons,
      selectMode: (mode: GameMode) => emit("select", mode),
    };
  },
});
