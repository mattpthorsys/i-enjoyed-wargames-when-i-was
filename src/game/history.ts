import { getRegion } from "./engine";
import type {
  GameState,
  HistoryActor,
  HistorySnapshot,
  IconName,
  TurnHistoryEntry,
} from "./types";

export interface HistoryEntryInput {
  id: number;
  actor: HistoryActor;
  icon?: IconName;
  action: string;
  result: string;
  details?: string[];
  regionId?: string | null;
  cycle?: number;
}

/** Captures immutable values for later after-action inspection. */
export function createHistorySnapshot(state: GameState): HistorySnapshot {
  return {
    cycle: state.cycle,
    defenseScore: state.defenseScore,
    redScore: state.redScore,
    population: state.population,
    casualties: state.casualties,
    order: state.order,
    medicalLoad: state.medicalLoad,
    intel: state.intel,
    escalation: state.escalation,
    sensors: state.assets.sensors,
    medicalTeams: state.assets.medical,
    deconUnits: state.assets.decon,
    publicTrust: state.assets.trust,
    initiative: state.offenseAssets.initiative,
    modelIntelligence: state.offenseAssets.intelligence,
    concealment: state.offenseAssets.concealment,
    attribution: state.attribution,
    activeEvents: state.activeEvents.length,
    resolvedEvents: state.resolved,
  };
}

export function createHistoryEntry(
  state: GameState,
  input: HistoryEntryInput,
): TurnHistoryEntry {
  const regionCode = input.regionId
    ? getRegion(input.regionId).code
    : null;
  const { controller, doctrine } = actorDescription(state, input.actor);

  return {
    id: input.id,
    sequence: input.id,
    cycle: input.cycle ?? state.cycle,
    actor: input.actor,
    icon: input.icon ?? defaultActorIcon(input.actor),
    controller,
    doctrine,
    action: input.action,
    regionCode,
    result: input.result,
    details: [...(input.details ?? [])],
    snapshot: createHistorySnapshot(state),
  };
}

function defaultActorIcon(actor: HistoryActor): IconName {
  if (actor === "blue") return "defense";
  if (actor === "red") return "offense";
  return "resolve";
}

function actorDescription(
  state: GameState,
  actor: HistoryActor,
): { controller: string; doctrine: string } {
  if (actor === "blue") {
    return {
      controller:
        state.config.blueController === "ai" ? "WOPR-BLUE" : "HUMAN",
      doctrine:
        state.config.blueDoctrine === "evidence"
          ? "EVIDENCE-LED"
          : "PROTECTION-FIRST",
    };
  }
  if (actor === "red") {
    return {
      controller:
        state.config.redController === "ai" ? "WOPR-RED" : "HUMAN",
      doctrine:
        state.config.redDoctrine === "deception"
          ? "DECEPTION"
          : "PRESSURE",
    };
  }
  return { controller: "WOPR", doctrine: "THEATER MODEL" };
}
