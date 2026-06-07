import { computed, defineComponent, type PropType } from "vue";

import type { IconName } from "@/game/types";

const iconPaths: Record<IconName, string> = {
  sample: "M4 19l5-5m6-8a5 5 0 11-7.1 7.1A5 5 0 0115 6zm-4 3h4m-2-2v4",
  medical: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  shelter: "M12 2l8 4v5c0 5-3.3 9-8 11-4.7-2-8-6-8-11V6l8-4zm-4 9h8m-4-4v8",
  decon: "M12 2s5 5.6 5 10a5 5 0 01-10 0c0-4.4 5-10 5-10zm-8 17h16M5 6l2 2m12-2l-2 2",
  broadcast: "M12 18v4m-4 0h8M12 6a2 2 0 110 4 2 2 0 010-4zm-5.7-2a8 8 0 000 10m11.4-10a8 8 0 010 10M9 6a4.5 4.5 0 000 6m6-6a4.5 4.5 0 010 6",
  hold: "M7 4h4v16H7zm6 0h4v16h-4z",
  recon: "M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6S2 12 2 12zm10-3a3 3 0 110 6 3 3 0 010-6z",
  feint: "M4 18l6-6-6-6m6 6h5a5 5 0 005-5V4m-10 8h5a5 5 0 015 5v3",
  pressure: "M2 7h6m-3-3l3 3-3 3m17-3h-6m3-3l-3 3 3 3M2 17h6m-3-3l3 3-3 3m17-3h-6m3-3l-3 3 3 3",
  surge: "M13 2L5 13h6l-1 9 9-13h-6z",
  noise: "M2 12h3l2-6 3 12 3-14 3 16 2-8h4",
  system: "M4 4h16v16H4zM8 8h8v8H8zm4-6v2m0 16v2M2 12h2m16 0h2",
  event: "M12 2l10 19H2L12 2zm0 6v6m0 3v1",
  resolve: "M3 12l6 6L21 5M4 4h8m-8 4h5",
  defense: "M12 2l8 4v5c0 5-3.3 9-8 11-4.7-2-8-6-8-11V6l8-4",
  offense: "M4 20L20 4m-8 0h8v8M3 8h6m-3-3l3 3-3 3",
  combined: "M8 5H3v5m13 9h5v-5M4 10a8 8 0 0114-4m2 8a8 8 0 01-14 4",
  human: "M12 3a4 4 0 110 8 4 4 0 010-8zM4 21a8 8 0 0116 0",
  ai: "M5 5h14v14H5zM9 9h.01M15 9h.01M9 15h6M12 2v3m0 14v3M2 12h3m14 0h3",
  evidence: "M4 4h10v16H4zM8 8h2m-2 4h2m-2 4h2m6-5a4 4 0 110 8 4 4 0 010-8zm3 7l3 3",
  protection: "M12 2l8 4v5c0 5-3.3 9-8 11-4.7-2-8-6-8-11V6l8-4M8 12h8",
  deception: "M3 12s3-5 7-5 7 5 11 5c-4 0-7 5-11 5S3 12 3 12zm7-2a2 2 0 110 4 2 2 0 010-4zm4 0a2 2 0 110 4 2 2 0 010-4",
  play: "M7 4l13 8-13 8z",
  pause: "M7 4h4v16H7zm6 0h4v16h-4z",
  speed: "M4 16a8 8 0 1116 0M12 12l5-4M6 16h12",
};

export default defineComponent({
  name: "IconGlyph",
  props: {
    name: {
      type: String as PropType<IconName>,
      required: true,
    },
    label: {
      type: String,
      default: "",
    },
    size: {
      type: Number,
      default: 24,
    },
  },
  setup(props) {
    const path = computed(() => iconPaths[props.name]);
    return { path };
  },
});
