import { defineComponent, type PropType } from "vue";

import IconGlyph from "@/components/IconGlyph/IconGlyph.vue";
import { scenarioObjectives } from "@/game/data";
import type {
  BlueDoctrine,
  ControllerType,
  IconName,
  RedDoctrine,
  ScenarioConfig,
  ScenarioObjective,
  ScenarioProfile,
} from "@/game/types";

interface ProfileChoice {
  id: ScenarioProfile;
  title: string;
  description: string;
  icon: IconName;
}

const profiles: ProfileChoice[] = [
  {
    id: "defense",
    title: "DEFENSE",
    description: "Blue is configurable. Red Cell is controlled by WOPR.",
    icon: "defense",
  },
  {
    id: "offense",
    title: "OFFENSE",
    description: "Red is configurable. Blue defense is controlled by WOPR.",
    icon: "offense",
  },
  {
    id: "both",
    title: "COMBINED",
    description: "Assign both seats independently, including AI against AI.",
    icon: "combined",
  },
];

export default defineComponent({
  name: "ScenarioSetup",
  components: { IconGlyph },
  props: {
    config: {
      type: Object as PropType<ScenarioConfig>,
      required: true,
    },
  },
  emits: {
    start: (_config: ScenarioConfig) => true,
    back: () => true,
  },
  setup(props, { emit }) {
    function setProfile(profile: ScenarioProfile): void {
      props.config.profile = profile;
      if (profile === "defense") props.config.redController = "ai";
      if (profile === "offense") props.config.blueController = "ai";
    }

    function setObjective(objective: ScenarioObjective): void {
      props.config.objective = objective;
    }

    function setController(
      side: "blue" | "red",
      value: ControllerType,
    ): void {
      if (side === "blue") props.config.blueController = value;
      else props.config.redController = value;
    }

    function setBlueDoctrine(value: BlueDoctrine): void {
      props.config.blueDoctrine = value;
    }

    function setRedDoctrine(value: RedDoctrine): void {
      props.config.redDoctrine = value;
    }

    return {
      profiles,
      scenarioObjectives,
      setProfile,
      setObjective,
      setController,
      setBlueDoctrine,
      setRedDoctrine,
      start: () => emit("start", { ...props.config }),
      back: () => emit("back"),
    };
  },
});
