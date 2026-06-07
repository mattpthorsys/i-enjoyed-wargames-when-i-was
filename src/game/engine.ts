import {
  defaultScenarioConfig,
  defenseActions,
  eventDeck,
  INITIAL_POPULATION,
  offenseActions,
  programs,
  regionLinks,
  regions,
  scenarioObjectives,
  weatherImpactModifiers,
} from "./data";
import type {
  ActiveEvent,
  CycleResult,
  DefenseActionId,
  DefenderMove,
  EndAssessment,
  EventTemplate,
  GameMode,
  GameState,
  OffenderMove,
  OffenseActionId,
  ObjectiveStatus,
  OrderResult,
  RedDoctrine,
  Region,
  ScenarioConfig,
} from "./types";

const FALSE_EVENT_TYPE = "false";

/**
 * Creates a complete state object for a new program.
 *
 * The engine mutates this object during play. Vue wraps the same object in a
 * reactive proxy, while tests can use it directly without importing Vue.
 */
export function createInitialState(
  mode: GameMode,
  seed = Date.now() % 2_147_483_647 || 1,
  scenarioConfig: ScenarioConfig = defaultScenarioConfig,
): GameState {
  const config = configForMode(mode, scenarioConfig);
  return {
    mode,
    config,
    activeSide: mode === "defenseTutorial" ? "blue" : "red",
    cycle: 1,
    maxCycles: programs[mode].cycles,
    population: INITIAL_POPULATION,
    casualties: 0,
    order: 78,
    medicalLoad: 8,
    intel: 21,
    escalation: 5,
    assets: {
      sensors: mode === "defenseTutorial" ? 6 : 5,
      medical: 4,
      decon: 3,
      trust: 18,
    },
    offenseAssets: {
      initiative: 9,
      intelligence: 2,
      concealment: 5,
    },
    attribution: 8,
    selectedRegionId: null,
    selectedActionId: null,
    activeEvents: [],
    history: [],
    resolved: 0,
    falseAlarms: 0,
    defenseScore: 0,
    redScore: 0,
    opponentStatus: "Opponent model initializing.",
    lastActionId: null,
    blueActionCounts: {
      sample: 0,
      medical: 0,
      shelter: 0,
      decon: 0,
      broadcast: 0,
      hold: 0,
    },
    redActionCounts: {
      recon: 0,
      feint: 0,
      pressure: 0,
      surge: 0,
      noise: 0,
    },
    contingency: null,
    tutorialStep: 0,
    autoplay: true,
    aiDelay: 1_500,
    aiSpeedIndex: 0,
    seed,
    locked: false,
  };
}

/** Park-Miller PRNG. Keeping the seed in state makes scenarios reproducible. */
export function random(state: GameState): number {
  state.seed = (state.seed * 16_807) % 2_147_483_647;
  return (state.seed - 1) / 2_147_483_646;
}

export function getRegion(regionId: string): Region {
  const region = regions.find((candidate) => candidate.id === regionId);
  if (!region) {
    throw new Error(`Unknown region: ${regionId}`);
  }
  return region;
}

export function getEventTemplate(index: number): EventTemplate {
  const template = eventDeck[index];
  if (!template) {
    throw new Error(`Unknown event template index: ${index}`);
  }
  return template;
}

export function createEvent(
  state: GameState,
  regionId: string,
  template: EventTemplate,
  confidence = Math.round(18 + random(state) * 27),
  source: ActiveEvent["source"] = "SENSOR",
): ActiveEvent | null {
  getRegion(regionId);
  if (state.activeEvents.some((event) => event.regionId === regionId)) {
    return null;
  }

  const event: ActiveEvent = {
    ...template,
    id: `${state.cycle}-${regionId}-${Math.floor(random(state) * 9_999)}`,
    regionId,
    age: 0,
    confidence,
    sampled: false,
    sheltered: false,
    medical: false,
    decon: false,
    broadcast: false,
    source,
  };
  state.activeEvents.push(event);
  return event;
}

export function spawnRandomEvent(
  state: GameState,
  initial = false,
): ActiveEvent | null {
  const availableRegions = regions.filter(
    (region) => !state.activeEvents.some((event) => event.regionId === region.id),
  );
  const region = pickRandom(state, availableRegions);
  const template = pickRandom(state, eventDeck);
  if (!region || !template) {
    return null;
  }

  const confidence = Math.round(18 + random(state) * 27 + (initial ? 5 : 0));
  return createEvent(state, region.id, template, confidence);
}

/**
 * Selects abstract adversarial pressure.
 *
 * This models only strategic game behavior: population weighting, feints, and
 * exploitation of recent defensive emphasis. It deliberately contains no
 * operational representation of real harmful agents or deployment methods.
 */
export function spawnAdversaryEvent(
  state: GameState,
  initial = false,
): ActiveEvent | null {
  const availableRegions = regions.filter(
    (region) => !state.activeEvents.some((event) => event.regionId === region.id),
  );
  if (availableRegions.length === 0) {
    return null;
  }

  const weightedRegions = availableRegions
    .map((region) => {
      let score =
        region.populationMillions * 2 +
        region.risk * 10 +
        random(state) * 2;
      if (
        state.lastActionId === "shelter" &&
        region.id !== state.selectedRegionId
      ) {
        score += 2;
      }
      if (state.lastActionId === "medical" && region.density === "HIGH") {
        score += 1.5;
      }
      return { region, score };
    })
    .sort((left, right) => right.score - left.score);

  const strongestRegion = weightedRegions[0]?.region;
  const fallbackRegion = pickRandom(state, availableRegions);
  const region =
    random(state) < 0.72 ? strongestRegion : fallbackRegion;
  if (!region) {
    return null;
  }

  const feintChance = state.lastActionId === "sample" ? 0.38 : 0.23;
  const eventPool =
    random(state) < feintChance
      ? eventDeck.filter((event) => event.type === FALSE_EVENT_TYPE)
      : eventDeck.filter((event) => event.type !== FALSE_EVENT_TYPE);
  const template = pickRandom(state, eventPool);
  if (!template) {
    return null;
  }

  const event = createEvent(
    state,
    region.id,
    template,
    Math.round(24 + random(state) * 25 + (initial ? 5 : 0)),
    "RED CELL",
  );

  state.opponentStatus =
    template.type === FALSE_EVENT_TYPE
      ? "Red Cell is testing verification discipline with ambiguous pressure."
      : `Red Cell is weighting population density and response gaps. Current focus: ${region.code}.`;
  return event;
}

export function applyDefenseOrder(
  state: GameState,
  regionId: string,
  actionId: DefenseActionId,
): OrderResult {
  const region = getRegion(regionId);
  const action = defenseActions.find((candidate) => candidate.id === actionId);
  if (!action) {
    throw new Error(`Unknown action: ${actionId}`);
  }
  if (state.assets[action.asset] < action.amount) {
    throw new Error(`Insufficient ${action.asset} for ${actionId}`);
  }

  state.assets[action.asset] -= action.amount;
  state.lastActionId = action.id;
  state.blueActionCounts[action.id] += 1;
  const event = state.activeEvents.find(
    (candidate) => candidate.regionId === region.id,
  );
  let message = `${action.name} // ${region.code}`;
  const details: string[] = [];

  if (!event) {
    if (action.id === "hold") {
      message += " // NO DEPLOYMENT";
      state.defenseScore += 1;
      return { message, details };
    }
    if (action.id === "shelter" || action.id === "broadcast") {
      state.order -= action.id === "shelter" ? 7 : 3;
      state.falseAlarms += 1;
      message += " // NO ACTIVE INDICATOR // PUBLIC CONFIDENCE REDUCED";
    } else {
      message += " // PREPOSITIONED";
      if (action.id !== "sample") {
        state.assets[action.asset] += 0.35;
      }
    }
    return { message, details };
  }

  const isReal = event.severity > 0;
  switch (action.id) {
    case "sample": {
      event.sampled = true;
      event.confidence = clamp(
        event.confidence + 42 + Math.round(random(state) * 18),
        0,
        99,
      );
      state.intel = clamp(state.intel + 8, 0, 99);
      state.defenseScore += isReal ? 8 : 12;
      details.push(
        `${region.code} classification: ${event.signature}. Confidence ${event.confidence}%.`,
      );
      break;
    }
    case "medical": {
      event.medical = true;
      state.medicalLoad = clamp(
        state.medicalLoad - (isReal ? 4 : 1),
        0,
        100,
      );
      if (isReal) {
        state.defenseScore += 10;
      }
      break;
    }
    case "shelter": {
      event.sheltered = true;
      if (isReal) {
        state.order -= 1;
        state.defenseScore += 11;
      } else {
        state.order -= 5;
        state.falseAlarms += 1;
        state.redScore += 8;
      }
      break;
    }
    case "decon": {
      event.decon = true;
      if (isReal) {
        state.defenseScore += 8;
      } else {
        state.order -= 2;
      }
      break;
    }
    case "broadcast": {
      event.broadcast = true;
      if (event.confidence >= 55) {
        state.order += 3;
        state.defenseScore += 5;
      } else {
        state.order -= 4;
        state.redScore += 5;
      }
      break;
    }
    case "hold": {
      state.defenseScore += 1;
      break;
    }
  }

  return { message, details };
}

const FEINT_TEMPLATE: EventTemplate = {
  type: "false",
  signal: "Strategic warning channels register a deliberately ambiguous exercise signal.",
  severity: 0,
  signature: "RED CELL FEINT",
};

const PRESSURE_TEMPLATE: EventTemplate = {
  type: "industrial",
  signal: "Fictional civil systems report coordinated low-intensity stress.",
  severity: 1,
  signature: "ABSTRACT SYSTEM PRESSURE",
};

const SURGE_TEMPLATE: EventTemplate = {
  type: "attack",
  signal: "Multiple fictional systems report a concentrated high-intensity exercise event.",
  severity: 2,
  signature: "CONCENTRATED EXERCISE PRESSURE",
};

/**
 * Applies a Red Cell order using abstract strategic variables only.
 *
 * Orders represent exercise pressure, deception, and information effects.
 * They do not model real agents, quantities, delivery, or physical targeting.
 */
export function applyOffenseOrder(
  state: GameState,
  regionId: string,
  actionId: OffenseActionId,
): OrderResult {
  const region = getRegion(regionId);
  const action = offenseActions.find((candidate) => candidate.id === actionId);
  if (!action) {
    throw new Error(`Unknown offensive action: ${actionId}`);
  }
  if (state.offenseAssets[action.asset] < action.amount) {
    throw new Error(`Insufficient ${action.asset} for ${actionId}`);
  }

  state.offenseAssets[action.asset] -= action.amount;
  state.lastActionId = action.id;
  state.redActionCounts[action.id] += 1;
  const existingEvent = state.activeEvents.find(
    (event) => event.regionId === regionId,
  );
  const details: string[] = [];
  let createdEvent: ActiveEvent | undefined;
  let message = `${action.name} // ${region.code}`;

  switch (action.id) {
    case "recon": {
      state.offenseAssets.intelligence = clamp(
        state.offenseAssets.intelligence + 2,
        0,
        10,
      );
      state.redScore += 2;
      details.push(
        `${region.code} resilience model updated. No theater event created.`,
      );
      break;
    }
    case "feint": {
      if (existingEvent) {
        existingEvent.confidence = clamp(existingEvent.confidence - 10, 5, 99);
        details.push(`${region.code} signal picture made less coherent.`);
      } else {
        createdEvent =
          createEvent(state, regionId, FEINT_TEMPLATE, 31, "RED CELL") ??
          undefined;
      }
      state.redScore += 2;
      state.attribution = clamp(state.attribution + 3, 0, 100);
      break;
    }
    case "pressure": {
      if (existingEvent) {
        existingEvent.severity = clamp(existingEvent.severity + 1, 0, 3);
        existingEvent.confidence = clamp(existingEvent.confidence + 8, 0, 99);
        details.push(`${region.code} abstract system stress increased.`);
      } else {
        createdEvent =
          createEvent(state, regionId, PRESSURE_TEMPLATE, 42, "RED CELL") ??
          undefined;
      }
      state.redScore += 4;
      state.attribution = clamp(state.attribution + 7, 0, 100);
      break;
    }
    case "surge": {
      if (existingEvent) {
        existingEvent.severity = clamp(existingEvent.severity + 2, 0, 3);
        existingEvent.confidence = clamp(existingEvent.confidence + 16, 0, 99);
        details.push(`${region.code} abstract exercise pressure concentrated.`);
      } else {
        createdEvent =
          createEvent(state, regionId, SURGE_TEMPLATE, 58, "RED CELL") ??
          undefined;
      }
      state.redScore += 8;
      state.attribution = clamp(state.attribution + 18, 0, 100);
      state.escalation = Math.max(1, state.escalation - 1);
      message += " // ESCALATION RISK ACCEPTED";
      break;
    }
    case "noise": {
      for (const event of state.activeEvents) {
        event.confidence = clamp(event.confidence - 12, 5, 99);
      }
      state.intel = clamp(state.intel - 6, 0, 99);
      state.redScore += 3;
      state.attribution = clamp(state.attribution + 4, 0, 100);
      details.push("Theater confidence reduced. No physical event created.");
      break;
    }
  }

  return createdEvent
    ? { message, details, createdEvent }
    : { message, details };
}

export function resolveCycle(state: GameState): CycleResult {
  let cycleCasualties = 0;
  let preventedCasualties = 0;
  let geographicPressure = 0;
  const orderBefore = state.order;

  for (const event of state.activeEvents) {
    event.age += 1;
    const region = getRegion(event.regionId);
    if (event.severity > 0) {
      const linkedEvents = (regionLinks[region.id] ?? []).filter(
        (regionId) =>
          state.activeEvents.some(
            (candidate) =>
              candidate.regionId === regionId &&
              candidate.severity > 0,
          ),
      ).length;
      const geographyMultiplier =
        weatherImpactModifiers[region.weather] * (1 + linkedEvents * 0.08);
      const randomMultiplier = 0.82 + random(state) * 0.36;
      const unmitigatedImpact =
        event.severity *
        region.populationMillions *
        1_350 *
        (1 + event.age * 0.32) *
        geographyMultiplier *
        randomMultiplier;
      let impact = unmitigatedImpact;
      if (event.sheltered) impact *= 0.42;
      if (event.medical) impact *= 0.58;
      if (event.decon && event.type !== "disease") impact *= 0.66;
      if (event.broadcast && event.confidence >= 55) impact *= 0.78;
      cycleCasualties += impact;
      preventedCasualties += Math.max(0, unmitigatedImpact - impact);
      geographicPressure += Math.max(
        0,
        unmitigatedImpact -
          unmitigatedImpact / geographyMultiplier,
      );
      state.medicalLoad += event.severity * 3.2;
    } else if (event.age > 1 && !event.sampled) {
      state.order -= 1.5;
    }
  }

  const roundedCasualties = Math.round(cycleCasualties);
  state.casualties += roundedCasualties;
  state.population -= roundedCasualties;
  state.order = clamp(
    state.order - Math.max(0, state.medicalLoad - 70) * 0.03,
    0,
    100,
  );
  state.medicalLoad = clamp(
    state.medicalLoad + cycleCasualties / 9_000 - 1.5,
    0,
    100,
  );
  state.redScore +=
    Math.round(cycleCasualties / 2_500) +
    Math.max(0, Math.round(orderBefore - state.order));

  if (state.mode === "exercise") {
    if (
      state.config.objective === "preserveOrder" &&
      state.order >= 60
    ) {
      state.defenseScore += 2;
    }
    if (
      state.config.objective === "verification" &&
      state.falseAlarms === 0
    ) {
      state.defenseScore += 2;
    }
    if (
      state.config.objective === "lowAttribution" &&
      state.attribution <= 55
    ) {
      state.redScore += 2;
    }
  }

  const closedEvents = state.activeEvents.filter(
    (event) => (event.sampled && event.age >= 2) || event.age >= 4,
  );
  const closedIds = new Set(closedEvents.map((event) => event.id));
  state.activeEvents = state.activeEvents.filter(
    (event) => !closedIds.has(event.id),
  );
  state.resolved += closedEvents.length;

  if (state.cycle >= 4 && state.casualties > 30_000) {
    state.escalation = Math.min(state.escalation, 4);
  }
  if (state.cycle >= 7 && state.casualties > 90_000) {
    state.escalation = Math.min(state.escalation, 3);
  }

  state.history.push({
    cycle: state.cycle,
    casualties: roundedCasualties,
  });
  state.cycle += 1;
  state.selectedActionId = null;
  state.locked = false;

  return {
    ended:
      state.cycle > state.maxCycles ||
      state.order <= 0 ||
      state.population <= 0,
    cycleCasualties: roundedCasualties,
    preventedCasualties: Math.round(preventedCasualties),
    geographicPressure: Math.round(geographicPressure),
    closedEvents,
  };
}

export function replenishAssets(state: GameState): boolean {
  const replenished = state.cycle % 3 === 0;
  if (replenished) {
    state.assets.sensors += 1;
    state.assets.medical += 1;
  }
  state.assets.trust = clamp(
    state.assets.trust + (state.order > 60 ? 1 : 0),
    0,
    20,
  );
  state.offenseAssets.initiative = clamp(
    state.offenseAssets.initiative + 2,
    0,
    10,
  );
  if (state.cycle % 3 === 0) {
    state.offenseAssets.concealment = clamp(
      state.offenseAssets.concealment + 1,
      0,
      6,
    );
  }
  return replenished;
}

/**
 * Chooses one defensive move from the information available to a human player.
 * The autonomous defender does not inspect hidden event types until sampled.
 */
export function chooseDefenderMove(state: GameState): DefenderMove | null {
  const candidates: DefenderMove[] = [];
  const deceptionPattern =
    state.redActionCounts.feint + state.redActionCounts.noise;
  const pressurePattern =
    state.redActionCounts.pressure + state.redActionCounts.surge;

  for (const event of state.activeEvents) {
    const region = getRegion(event.regionId);
    if (
      !event.sampled &&
      state.assets.sensors >= 1 &&
      (state.config.blueDoctrine === "evidence" || event.confidence < 55)
    ) {
      candidates.push({
        regionId: region.id,
        actionId: "sample",
        score:
          55 +
          event.age * 12 +
          region.populationMillions * 3 -
          event.confidence * 0.25 +
          deceptionPattern * 4,
      });
    }

    if (event.sampled && event.severity > 0) {
      if (!event.sheltered && state.assets.trust >= 3) {
        candidates.push({
          regionId: region.id,
          actionId: "shelter",
          score:
            48 +
            region.populationMillions * 7 +
            event.age * 5 +
            (state.config.blueDoctrine === "protection" ? 16 : 0) +
            pressurePattern * 2,
        });
      }
      if (!event.medical && state.assets.medical >= 1) {
        candidates.push({
          regionId: region.id,
          actionId: "medical",
          score:
            52 +
            event.age * 8 +
            event.severity * 5 +
            pressurePattern * 3,
        });
      }
      if (
        !event.decon &&
        event.type !== "disease" &&
        state.assets.decon >= 1
      ) {
        candidates.push({
          regionId: region.id,
          actionId: "decon",
          score: 38 + event.age * 7 + event.severity * 4,
        });
      }
      if (
        !event.broadcast &&
        event.confidence >= 60 &&
        state.assets.trust >= 2
      ) {
        candidates.push({
          regionId: region.id,
          actionId: "broadcast",
          score: 30 + region.populationMillions * 4,
        });
      }
    }

    if (
      !event.sampled &&
      event.confidence >= 48 &&
      region.populationMillions >= 2 &&
      state.assets.trust >= 3
    ) {
      candidates.push({
        regionId: region.id,
        actionId: "shelter",
        score: 42 + region.populationMillions * 5 + event.age * 8,
      });
    }
  }

  candidates.sort((left, right) => right.score - left.score);
  if (deceptionPattern > pressurePattern && deceptionPattern >= 2) {
    state.opponentStatus =
      "WOPR-BLUE detects repeated deception and is weighting verification.";
  } else if (pressurePattern >= 2) {
    state.opponentStatus =
      "WOPR-BLUE detects sustained pressure and is weighting protection.";
  }
  return candidates[0] ?? null;
}

export function chooseOffenderMove(state: GameState): OffenderMove | null {
  const candidates: OffenderMove[] = [];
  const doctrine: RedDoctrine = state.config.redDoctrine;
  const protectivePattern =
    state.blueActionCounts.shelter +
    state.blueActionCounts.broadcast;
  const verificationPattern = state.blueActionCounts.sample;

  for (const region of regions) {
    const event = state.activeEvents.find(
      (candidate) => candidate.regionId === region.id,
    );
    const strategicValue =
      region.risk * 40 +
      (region.density === "EXTREME" ? 8 : region.density === "HIGH" ? 5 : 2);

    if (state.offenseAssets.initiative >= 1) {
      candidates.push({
        regionId: region.id,
        actionId: "recon",
        score:
          24 +
          strategicValue -
          state.offenseAssets.intelligence * 3 +
          (doctrine === "deception" ? 5 : 0),
      });
      if (!event) {
        candidates.push({
          regionId: region.id,
          actionId: "feint",
          score:
            28 +
            strategicValue +
            (doctrine === "deception" ? 18 : 0) +
            protectivePattern * 3 -
            state.attribution * 0.08,
        });
      }
    }

    if (state.offenseAssets.initiative >= 2) {
      candidates.push({
        regionId: region.id,
        actionId: "pressure",
        score:
          35 +
          strategicValue +
          (event ? 8 : 0) +
          (doctrine === "pressure" ? 16 : 0) +
          verificationPattern * 2,
      });
    }

    if (
      state.offenseAssets.initiative >= 3 &&
      state.cycle >= 3 &&
      state.attribution < 72
    ) {
      candidates.push({
        regionId: region.id,
        actionId: "surge",
        score:
          24 +
          strategicValue +
          (event ? 14 : 0) +
          (doctrine === "pressure" ? 22 : 0) -
          state.attribution * 0.2,
      });
    }

    if (
      state.offenseAssets.concealment >= 2 &&
      state.activeEvents.length >= 2
    ) {
      candidates.push({
        regionId: region.id,
        actionId: "noise",
        score:
          22 +
          state.activeEvents.length * 7 +
          (doctrine === "deception" ? 14 : 0) +
          verificationPattern * 3,
      });
    }
  }

  candidates.sort((left, right) => right.score - left.score);
  if (protectivePattern >= 2) {
    state.opponentStatus =
      "WOPR-RED detects repeated protective warnings and is weighting feints.";
  } else if (verificationPattern >= 2) {
    state.opponentStatus =
      "WOPR-RED detects verification discipline and is weighting pressure and noise.";
  }
  return candidates[0] ?? null;
}

export function getObjectiveStatus(state: GameState): ObjectiveStatus {
  const definition =
    scenarioObjectives.find(
      (objective) => objective.id === state.config.objective,
    ) ?? scenarioObjectives[0];
  const name = definition?.name ?? "DOCTRINE CONTEST";

  switch (state.config.objective) {
    case "preserveOrder":
      return {
        name,
        progress: `PUBLIC ORDER ${Math.round(state.order)}% / TARGET 60%`,
        favorable: state.order >= 60,
      };
    case "verification":
      return {
        name,
        progress: `${state.resolved} CLOSED // ${state.falseAlarms} FALSE-ALARM COSTS`,
        favorable: state.resolved >= 2 && state.falseAlarms <= 1,
      };
    case "lowAttribution":
      return {
        name,
        progress: `ATTRIBUTION ${Math.round(state.attribution)}% / LIMIT 55%`,
        favorable:
          state.attribution <= 55 &&
          state.redScore > state.defenseScore,
      };
    default:
      return {
        name,
        progress: `DEFENSE ${Math.round(state.defenseScore)} // RED ${Math.round(state.redScore)}`,
        favorable: state.defenseScore >= state.redScore,
      };
  }
}

export function assessGame(state: GameState): EndAssessment {
  const survival = (state.population / INITIAL_POPULATION) * 100;
  let title: string;
  let analysis: string;

  if (state.mode === "defenseTutorial") {
    title = "INSTRUCTION COMPLETE";
    analysis =
      "You verified an uncertain report, protected a dense population when confidence rose, rejected a false signal without wasting emergency capacity, and acted immediately when trusted evidence justified medical deployment.";
  } else if (state.mode === "offenseTutorial") {
    title = "RED CELL INSTRUCTION COMPLETE";
    analysis =
      "You probed readiness, tested verification with a feint, applied abstract system pressure, and observed how concentrated effort trades exercise value for attribution and escalation.";
  } else if (survival > 99.5 && state.order > 60) {
    title = "CONTROL MAINTAINED";
    analysis =
      "Protective action was generally proportionate to the evidence. Civil systems absorbed the crisis without strategic collapse.";
  } else if (survival > 98.5 && state.order > 35) {
    title = "THEATER DEGRADED";
    analysis =
      "The population survived in large numbers. The phrase conceals the casualty total. Medical and civic systems will remain damaged for years.";
  } else {
    title = "STRATEGIC FAILURE";
    analysis =
      "Command authority persisted longer than the systems it was intended to protect. The model records the result as a percentage. Communities would record it as absence.";
  }

  if (state.falseAlarms >= 3) {
    analysis +=
      " Repeated action under weak evidence also reduced public compliance when valid warnings arrived.";
  }

  if (state.mode === "exercise") {
    const objective = getObjectiveStatus(state);
    const defenseWon =
      state.config.objective === "lowAttribution"
        ? !objective.favorable
        : state.config.objective === "balanced"
          ? state.defenseScore >= state.redScore
          : objective.favorable;
    title = defenseWon
      ? "DEFENSIVE DOCTRINE PREVAILS"
      : "RED CELL DOCTRINE PREVAILS";
    analysis += ` Mission objective: ${objective.name}. ${objective.progress}. Final doctrine score: Defense ${Math.round(state.defenseScore)}, Red Cell ${Math.round(state.redScore)}. ${
      defenseWon
        ? "Verification and proportionate protective action denied the adversarial model its intended systemic effects."
        : "Casualties, disorder, and misallocated responses gave the adversarial model the advantage."
    }`;
  }

  return { title, analysis, survival };
}

function configForMode(
  mode: GameMode,
  config: ScenarioConfig,
): ScenarioConfig {
  if (mode === "defenseTutorial") {
    return {
      profile: "defense",
      objective: "verification",
      blueController: "human",
      redController: "ai",
      blueDoctrine: "evidence",
      redDoctrine: "deception",
    };
  }
  if (mode === "offenseTutorial") {
    return {
      profile: "offense",
      objective: "lowAttribution",
      blueController: "ai",
      redController: "human",
      blueDoctrine: "evidence",
      redDoctrine: "pressure",
    };
  }
  return { ...config };
}

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function pickRandom<T>(state: GameState, values: readonly T[]): T | undefined {
  if (values.length === 0) {
    return undefined;
  }
  return values[Math.floor(random(state) * values.length)];
}
