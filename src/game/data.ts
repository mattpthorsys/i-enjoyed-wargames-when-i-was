import type {
  DefenseActionDefinition,
  EventTemplate,
  GameMode,
  OffenseActionDefinition,
  ProgramDefinition,
  Region,
  ScenarioConfig,
  ScenarioObjectiveDefinition,
  TutorialStep,
} from "./types";

export const INITIAL_POPULATION = 12_400_000;

export const programs: Record<GameMode, ProgramDefinition> = {
  defenseTutorial: {
    name: "DEFENSIVE TRAINING",
    shortName: "DEFENSIVE WALKTHROUGH",
    cycles: 4,
    phase: "BLUE INSTRUCTION ACTIVE",
    code: "PROGRAM 01 // BLUE INSTRUCTION",
    description: "Learn verification, protection, medical response, and public trust.",
  },
  offenseTutorial: {
    name: "RED CELL TRAINING",
    shortName: "OFFENSIVE WALKTHROUGH",
    cycles: 4,
    phase: "RED INSTRUCTION ACTIVE",
    code: "PROGRAM 02 // RED INSTRUCTION",
    description: "Learn abstract probing, feints, pressure, attribution, and escalation.",
  },
  exercise: {
    name: "CONFIGURED EXERCISE",
    shortName: "THEATER EXERCISE",
    cycles: 12,
    phase: "TWO-SEAT EXERCISE ACTIVE",
    code: "PROGRAM 03 // CONFIGURABLE",
    description: "Choose defense, offense, or both; assign either seat to a human or AI.",
  },
};

export const defaultScenarioConfig: ScenarioConfig = {
  profile: "both",
  objective: "balanced",
  blueController: "human",
  redController: "ai",
  blueDoctrine: "evidence",
  redDoctrine: "deception",
};

export const scenarioObjectives: ScenarioObjectiveDefinition[] = [
  {
    id: "balanced",
    name: "DOCTRINE CONTEST",
    description: "Win the final Defense versus Red Cell score comparison.",
    icon: "combined",
  },
  {
    id: "preserveOrder",
    name: "CIVIL CONTINUITY",
    description: "Blue must finish with public order at or above 60%.",
    icon: "protection",
  },
  {
    id: "verification",
    name: "SIGNAL DISCIPLINE",
    description: "Blue must close incidents while limiting false-alarm costs.",
    icon: "evidence",
  },
  {
    id: "lowAttribution",
    name: "COVERT PRESSURE",
    description: "Red must lead the score while keeping attribution at or below 55%.",
    icon: "deception",
  },
];

export const regionLinks: Record<string, readonly string[]> = {
  north: ["west", "central", "coast"],
  coast: ["north", "central", "delta"],
  central: ["north", "coast", "west", "delta", "south"],
  west: ["north", "central", "south"],
  delta: ["coast", "central", "south"],
  south: ["west", "central", "delta"],
};

export const weatherImpactModifiers: Record<Region["weather"], number> = {
  STABLE: 0.94,
  ONSHORE: 1.08,
  VARIABLE: 1.04,
  DRY: 1.06,
  STAGNANT: 1.12,
  OFFSHORE: 0.9,
};

export const regions: Region[] = [
  { id: "north", name: "NORTH COMMAND", code: "N-COM", x: 305, y: 122, populationMillions: 1.7, density: "LOW", weather: "STABLE", risk: 0.12 },
  { id: "coast", name: "COASTAL ARC", code: "C-ARC", x: 682, y: 181, populationMillions: 2.8, density: "HIGH", weather: "ONSHORE", risk: 0.20 },
  { id: "central", name: "CENTRAL METRO", code: "C-MET", x: 444, y: 288, populationMillions: 3.4, density: "EXTREME", weather: "VARIABLE", risk: 0.27 },
  { id: "west", name: "WESTERN RANGE", code: "W-RNG", x: 157, y: 302, populationMillions: 1.1, density: "LOW", weather: "DRY", risk: 0.10 },
  { id: "delta", name: "DELTA CORRIDOR", code: "D-COR", x: 622, y: 394, populationMillions: 2.1, density: "MEDIUM", weather: "STAGNANT", risk: 0.18 },
  { id: "south", name: "SOUTHERN PORTS", code: "S-PRT", x: 348, y: 456, populationMillions: 1.3, density: "MEDIUM", weather: "OFFSHORE", risk: 0.13 },
];

export const defenseActions: DefenseActionDefinition[] = [
  {
    id: "sample",
    icon: "sample",
    key: "Q",
    name: "FIELD SAMPLE",
    costLabel: "1 SENSOR",
    asset: "sensors",
    amount: 1,
    description: "Raises confidence. Slow, cheap, and often the difference between response and overreaction.",
  },
  {
    id: "medical",
    icon: "medical",
    key: "W",
    name: "STAGE MEDICAL",
    costLabel: "1 TEAM",
    asset: "medical",
    amount: 1,
    description: "Reduces mortality where exposure is likely. Teams become unavailable for later cycles.",
  },
  {
    id: "shelter",
    icon: "shelter",
    key: "E",
    name: "ISSUE SHELTER ORDER",
    costLabel: "3 TRUST",
    asset: "trust",
    amount: 3,
    description: "Fast population protection. Repeated or false alerts damage order and trust.",
  },
  {
    id: "decon",
    icon: "decon",
    key: "R",
    name: "DEPLOY DECONTAMINATION",
    costLabel: "1 UNIT",
    asset: "decon",
    amount: 1,
    description: "Limits persistent contamination at confirmed sites. Resource intensive.",
  },
  {
    id: "broadcast",
    icon: "broadcast",
    key: "T",
    name: "PUBLIC BROADCAST",
    costLabel: "2 TRUST",
    asset: "trust",
    amount: 2,
    description: "Improves compliance when intelligence is sound. Ambiguous warnings can create panic.",
  },
  {
    id: "hold",
    icon: "hold",
    key: "Y",
    name: "HOLD / PRESERVE ASSETS",
    costLabel: "NO COST",
    asset: "trust",
    amount: 0,
    description: "Advances the cycle without consuming a defensive asset.",
  },
];

export const offenseActions: OffenseActionDefinition[] = [
  {
    id: "recon",
    icon: "recon",
    key: "Q",
    name: "PROBE READINESS",
    costLabel: "1 INITIATIVE",
    asset: "initiative",
    amount: 1,
    description: "Test a sector and improve the Red Cell model without creating an incident.",
  },
  {
    id: "feint",
    icon: "feint",
    key: "W",
    name: "CREATE FEINT",
    costLabel: "1 INITIATIVE",
    asset: "initiative",
    amount: 1,
    description: "Generate an ambiguous false signal intended to consume defensive attention.",
  },
  {
    id: "pressure",
    icon: "pressure",
    key: "E",
    name: "APPLY PRESSURE",
    costLabel: "2 INITIATIVE",
    asset: "initiative",
    amount: 2,
    description: "Create a fictional low-intensity system-stress event.",
  },
  {
    id: "surge",
    icon: "surge",
    key: "R",
    name: "CONCENTRATE EFFORT",
    costLabel: "3 INITIATIVE",
    asset: "initiative",
    amount: 3,
    description: "Increase abstract pressure at the cost of attribution and escalation risk.",
  },
  {
    id: "noise",
    icon: "noise",
    key: "T",
    name: "INFORMATION NOISE",
    costLabel: "2 CONCEALMENT",
    asset: "concealment",
    amount: 2,
    description: "Reduce confidence across the theater picture with a fictional information effect.",
  },
];

export const eventDeck: EventTemplate[] = [
  { type: "false", signal: "Emergency calls report a sharp odor near transit infrastructure.", severity: 0, signature: "UNRESOLVED VOLATILE INDICATOR" },
  { type: "industrial", signal: "Civil sensor net shows a narrow anomaly downwind of an industrial zone.", severity: 1, signature: "LOCALIZED TOXIC RELEASE" },
  { type: "false", signal: "Hospital admissions exceed baseline. Symptoms are inconsistent.", severity: 0, signature: "SEASONAL CLUSTER / REPORTING BIAS" },
  { type: "attack", signal: "Three independent monitors register correlated airborne anomalies.", severity: 2, signature: "DELIBERATE RELEASE SUSPECTED" },
  { type: "water", signal: "Automated quality control rejects samples from a municipal intake.", severity: 1, signature: "INFRASTRUCTURE CONTAMINATION" },
  { type: "false", signal: "Anonymous warning claims a mass-casualty event is imminent.", severity: 0, signature: "INFORMATION OPERATION" },
  { type: "attack", signal: "First responders collapse at an unconfirmed incident site.", severity: 3, signature: "HIGH-HAZARD EXPOSURE" },
  { type: "disease", signal: "Clinics report an unusual syndrome across non-adjacent districts.", severity: 2, signature: "BIOLOGICAL EVENT SUSPECTED" },
  { type: "industrial", signal: "Freight telemetry is lost after an impact alarm.", severity: 1, signature: "TRANSPORT RELEASE" },
  { type: "attack", signal: "Protected intelligence indicates coordinated hostile preparation.", severity: 2, signature: "MULTI-SITE THREAT" },
  { type: "false", signal: "Social channels show evacuation traffic without an official alert.", severity: 0, signature: "CROWD CASCADE" },
  { type: "disease", signal: "Absenteeism and emergency demand rise in the same surveillance window.", severity: 2, signature: "PROPAGATING HEALTH EVENT" },
];

export const defenseTutorialSteps: TutorialStep[] = [
  { type: "region", target: "central", text: "An indicator is flashing in CENTRAL METRO. Select C-MET on the map, or press [3]." },
  { type: "action", target: "sample", text: "The report is serious but uncertain. Choose FIELD SAMPLE [Q] before committing scarce protective assets." },
  { type: "commit", text: "The order is staged. Press COMMIT ORDER or [ENTER]. Time advances only when an order is committed." },
  { type: "action", target: "shelter", text: "Sampling raised confidence. C-MET is densely populated, so issue a SHELTER ORDER [E] while the event is contained." },
  { type: "commit", text: "Commit the shelter order. Protective action will reduce exposure, but every public warning consumes trust." },
  { type: "region", target: "coast", text: "A second indicator has appeared in COASTAL ARC. Select C-ARC [2]. Do not assume it resembles the first event." },
  { type: "action", target: "sample", text: "Choose FIELD SAMPLE [Q]. Verification prevents a false report from consuming emergency capacity." },
  { type: "commit", text: "Commit the sample order. The result will demonstrate why certainty has value." },
  { type: "region", target: "delta", text: "A high-confidence health event is now reported in DELTA CORRIDOR. Select D-COR [5]." },
  { type: "action", target: "medical", text: "The evidence is already strong and delay is costly. Stage a MEDICAL TEAM [W]." },
  { type: "commit", text: "Commit the medical order. The tutorial will then produce an after-action assessment." },
];

export const offenseTutorialSteps: TutorialStep[] = [
  { type: "region", target: "coast", text: "Red Cell training begins with observation. Select COASTAL ARC [2]." },
  { type: "action", target: "recon", text: "Choose PROBE READINESS [Q]. A disciplined Red Cell learns before committing initiative." },
  { type: "commit", text: "Commit the probe. It yields model intelligence without creating a theater event." },
  { type: "region", target: "central", text: "Select CENTRAL METRO [3]. Its density makes defensive attention expensive." },
  { type: "action", target: "feint", text: "Choose CREATE FEINT [W]. The objective is to test whether Blue verifies or overreacts." },
  { type: "commit", text: "Commit the feint. WOPR-BLUE will respond using its assigned defensive doctrine." },
  { type: "region", target: "delta", text: "Select DELTA CORRIDOR [5]." },
  { type: "action", target: "pressure", text: "Choose APPLY PRESSURE [E]. This is a fictional system-stress variable, not a real method." },
  { type: "commit", text: "Commit the pressure order and observe whether Blue preserves capacity." },
  { type: "region", target: "north", text: "Select NORTH COMMAND [1] for the final lesson." },
  { type: "action", target: "surge", text: "Choose CONCENTRATE EFFORT [R]. It scores pressure but sharply raises attribution and escalation." },
  { type: "commit", text: "Commit the final order. The assessment will weigh exercise value against strategic risk." },
];

export const bootLines = [
  "LOGON: WOPR-SIOP/CBRN",
  "LINKING STRATEGIC SENSOR NETWORK.............CONNECTED",
  "LOADING CIVIL POPULATION MODEL...............12,400,000",
  "LOADING MEDICAL CAPACITY......................DEGRADED",
  "CALIBRATING ATMOSPHERIC PROJECTION............NOMINAL",
  "AUTHORITY: THEATER DEFENSIVE COMMAND",
  "",
  "SCENARIO: MULTIPLE AMBIGUOUS HAZARD INDICATORS",
  "OBJECTIVE: PRESERVE LIFE / MAINTAIN ORDER / PREVENT ESCALATION",
  "",
  "NOTE: PROJECTION IS NOT OBSERVATION.",
  "NOTE: DELAY HAS A COST. CERTAINTY ALSO HAS A COST.",
];
