export type GameMode = "defenseTutorial" | "offenseTutorial" | "exercise";

export type GameScreen = "boot" | "modes" | "setup" | "game" | "end";

export type Side = "blue" | "red";

export type ScenarioProfile = "defense" | "offense" | "both";

export type ScenarioObjective =
  | "balanced"
  | "preserveOrder"
  | "verification"
  | "lowAttribution";

export type ControllerType = "human" | "ai";

export type BlueDoctrine = "evidence" | "protection";

export type RedDoctrine = "deception" | "pressure";

export type DefenseActionId =
  | "sample"
  | "medical"
  | "shelter"
  | "decon"
  | "broadcast"
  | "hold";

export type OffenseActionId =
  | "recon"
  | "feint"
  | "pressure"
  | "surge"
  | "noise";

export type ActionId = DefenseActionId | OffenseActionId;

export type IconName =
  | "sample"
  | "medical"
  | "shelter"
  | "decon"
  | "broadcast"
  | "hold"
  | "recon"
  | "feint"
  | "pressure"
  | "surge"
  | "noise"
  | "system"
  | "event"
  | "resolve"
  | "defense"
  | "offense"
  | "combined"
  | "human"
  | "ai"
  | "evidence"
  | "protection"
  | "deception"
  | "play"
  | "pause"
  | "speed";

export type DefenseAssetId = "sensors" | "medical" | "decon" | "trust";

export type OffenseAssetId = "initiative" | "intelligence" | "concealment";

export type EventType = "false" | "industrial" | "attack" | "water" | "disease";

export type TutorialInput = "region" | "action" | "commit";

export interface ProgramDefinition {
  name: string;
  shortName: string;
  cycles: number;
  phase: string;
  code: string;
  description: string;
}

export interface ScenarioConfig {
  profile: ScenarioProfile;
  objective: ScenarioObjective;
  blueController: ControllerType;
  redController: ControllerType;
  blueDoctrine: BlueDoctrine;
  redDoctrine: RedDoctrine;
}

export interface ScenarioObjectiveDefinition {
  id: ScenarioObjective;
  name: string;
  description: string;
  icon: IconName;
}

export interface Region {
  id: string;
  name: string;
  code: string;
  x: number;
  y: number;
  populationMillions: number;
  density: "LOW" | "MEDIUM" | "HIGH" | "EXTREME";
  weather: "STABLE" | "ONSHORE" | "VARIABLE" | "DRY" | "STAGNANT" | "OFFSHORE";
  risk: number;
}

export interface DefenseActionDefinition {
  id: DefenseActionId;
  icon: IconName;
  key: string;
  name: string;
  costLabel: string;
  asset: DefenseAssetId;
  amount: number;
  description: string;
}

export interface OffenseActionDefinition {
  id: OffenseActionId;
  icon: IconName;
  key: string;
  name: string;
  costLabel: string;
  asset: OffenseAssetId;
  amount: number;
  description: string;
}

export interface EventTemplate {
  type: EventType;
  signal: string;
  severity: number;
  signature: string;
}

export interface ActiveEvent extends EventTemplate {
  id: string;
  regionId: string;
  age: number;
  confidence: number;
  sampled: boolean;
  sheltered: boolean;
  medical: boolean;
  decon: boolean;
  broadcast: boolean;
  source: "SENSOR" | "RED CELL" | "EXERCISE";
}

export interface Assets {
  sensors: number;
  medical: number;
  decon: number;
  trust: number;
}

export interface OffenseAssets {
  initiative: number;
  intelligence: number;
  concealment: number;
}

export interface CycleRecord {
  cycle: number;
  casualties: number;
}

export interface ContingencyOrder {
  regionId: string;
  actionId: DefenseActionId;
  minimumConfidence: number;
  armedCycle: number;
}

export interface CycleReport {
  cycle: number;
  casualties: number;
  preventedCasualties: number;
  trustSpent: number;
  intelChange: number;
  defenseScoreChange: number;
  redScoreChange: number;
  closedEvents: number;
  geographicPressure: number;
  summary: string;
}

export interface ObjectiveStatus {
  name: string;
  progress: string;
  favorable: boolean;
}

export type HistoryActor = Side | "system";

export interface HistorySnapshot {
  cycle: number;
  defenseScore: number;
  redScore: number;
  population: number;
  casualties: number;
  order: number;
  medicalLoad: number;
  intel: number;
  escalation: number;
  sensors: number;
  medicalTeams: number;
  deconUnits: number;
  publicTrust: number;
  initiative: number;
  modelIntelligence: number;
  concealment: number;
  attribution: number;
  activeEvents: number;
  resolvedEvents: number;
}

export interface TurnHistoryEntry {
  id: number;
  sequence: number;
  cycle: number;
  actor: HistoryActor;
  icon: IconName;
  controller: string;
  doctrine: string;
  action: string;
  regionCode: string | null;
  result: string;
  details: readonly string[];
  snapshot: HistorySnapshot;
}

export interface LogEntry {
  id: number;
  day: string;
  source: string;
  icon: IconName;
  message: string;
  level: "" | "warning" | "critical";
}

export interface VisualEffect {
  id: number;
  regionId: string;
  side: Side | "system";
  icon: IconName;
  label: string;
}

export interface TutorialStep {
  type: TutorialInput;
  target?: string;
  text: string;
}

export interface DefenderMove {
  regionId: string;
  actionId: DefenseActionId;
  score: number;
}

export interface OffenderMove {
  regionId: string;
  actionId: OffenseActionId;
  score: number;
}

export interface GameState {
  mode: GameMode;
  config: ScenarioConfig;
  activeSide: Side;
  cycle: number;
  maxCycles: number;
  population: number;
  casualties: number;
  order: number;
  medicalLoad: number;
  intel: number;
  escalation: number;
  assets: Assets;
  offenseAssets: OffenseAssets;
  attribution: number;
  selectedRegionId: string | null;
  selectedActionId: ActionId | null;
  activeEvents: ActiveEvent[];
  history: CycleRecord[];
  resolved: number;
  falseAlarms: number;
  defenseScore: number;
  redScore: number;
  opponentStatus: string;
  lastActionId: ActionId | null;
  blueActionCounts: Record<DefenseActionId, number>;
  redActionCounts: Record<OffenseActionId, number>;
  contingency: ContingencyOrder | null;
  tutorialStep: number;
  autoplay: boolean;
  aiDelay: number;
  aiSpeedIndex: number;
  seed: number;
  locked: boolean;
}

export interface OrderResult {
  message: string;
  details: string[];
  createdEvent?: ActiveEvent;
}

export interface CycleResult {
  ended: boolean;
  cycleCasualties: number;
  preventedCasualties: number;
  geographicPressure: number;
  closedEvents: ActiveEvent[];
}

export interface EndAssessment {
  title: string;
  analysis: string;
  survival: number;
}
