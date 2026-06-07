import {
  computed,
  onBeforeUnmount,
  reactive,
  readonly,
  ref,
} from "vue";

import {
  defaultScenarioConfig,
  defenseActions,
  defenseTutorialSteps,
  offenseActions,
  offenseTutorialSteps,
  programs,
  regions,
} from "@/game/data";
import {
  applyOffenseOrder,
  applyDefenseOrder,
  assessGame,
  chooseDefenderMove,
  chooseOffenderMove,
  createEvent,
  createInitialState,
  getEventTemplate,
  getRegion,
  replenishAssets,
  resolveCycle,
} from "@/game/engine";
import { createHistoryEntry } from "@/game/history";
import type {
  ActionId,
  ActiveEvent,
  CycleReport,
  DefenseActionId,
  GameMode,
  GameScreen,
  GameState,
  IconName,
  LogEntry,
  OffenseActionId,
  ScenarioConfig,
  Side,
  TutorialInput,
  TurnHistoryEntry,
  VisualEffect,
} from "@/game/types";

const AI_SPEEDS = [
  { label: "1X", delay: 1_500 },
  { label: "2X", delay: 800 },
  { label: "4X", delay: 420 },
] as const;

/**
 * Coordinates a two-seat exercise session.
 *
 * Red Cell applies abstract strategic pressure. Blue Command responds. The
 * framework-independent engine owns outcomes; this composable owns turn order,
 * tutorial restrictions, logs, keyboard input, and deliberate pacing.
 */
export function useGame() {
  const screen = ref<GameScreen>("boot");
  const state = reactive<GameState>(createInitialState("exercise"));
  const setupConfig = reactive<ScenarioConfig>({ ...defaultScenarioConfig });
  const logs = ref<LogEntry[]>([]);
  const turnHistory = ref<TurnHistoryEntry[]>([]);
  const visualEffects = ref<VisualEffect[]>([]);
  const flashMessage = ref("");
  const flashIcon = ref<IconName>("system");
  const lastCycleReport = ref<CycleReport | null>(null);
  const helpOpen = ref(false);
  let nextLogId = 1;
  let nextHistoryId = 1;
  let nextVisualEffectId = 1;
  let aiTimer: ReturnType<typeof setTimeout> | null = null;
  let resolutionTimer: ReturnType<typeof setTimeout> | null = null;
  let contingencyTimer: ReturnType<typeof setTimeout> | null = null;
  let flashTimer: ReturnType<typeof setTimeout> | null = null;
  const visualEffectTimers = new Set<ReturnType<typeof setTimeout>>();
  let cycleBaseline = captureCycleBaseline(state);

  const program = computed(() => programs[state.mode]);
  const selectedRegion = computed(() =>
    state.selectedRegionId ? getRegion(state.selectedRegionId) : null,
  );
  const selectedEvent = computed(() =>
    state.selectedRegionId
      ? state.activeEvents.find(
          (event) => event.regionId === state.selectedRegionId,
        ) ?? null
      : null,
  );
  const tutorialSteps = computed(() => {
    if (state.mode === "defenseTutorial") return defenseTutorialSteps;
    if (state.mode === "offenseTutorial") return offenseTutorialSteps;
    return [];
  });
  const tutorialStep = computed(
    () => tutorialSteps.value[state.tutorialStep] ?? null,
  );
  const assessment = computed(() => assessGame(state));
  const aiSpeedLabel = computed(
    () => AI_SPEEDS[state.aiSpeedIndex]?.label ?? AI_SPEEDS[0].label,
  );
  const isContest = computed(() => state.mode === "exercise");
  const isAiVsAi = computed(
    () =>
      state.mode === "exercise" &&
      state.config.blueController === "ai" &&
      state.config.redController === "ai",
  );
  const activeController = computed(() =>
    state.activeSide === "blue"
      ? state.config.blueController
      : state.config.redController,
  );
  const activeActions = computed(() =>
    state.activeSide === "blue" ? defenseActions : offenseActions,
  );
  const isHumanTurn = computed(
    () => activeController.value === "human" && !state.locked,
  );

  function showModeScreen(): void {
    clearSimulationTimers();
    screen.value = "modes";
  }

  function chooseProgram(mode: GameMode): void {
    if (mode === "exercise") {
      screen.value = "setup";
      return;
    }
    startGame(mode);
  }

  function startConfiguredExercise(config: ScenarioConfig): void {
    startGame("exercise", normalizeConfig(config));
  }

  function startGame(
    mode: GameMode,
    config: ScenarioConfig = defaultScenarioConfig,
  ): void {
    clearSimulationTimers();
    Object.assign(
      state,
      createInitialState(mode, Date.now() % 2_147_483_647 || 1, config),
    );
    logs.value = [];
    turnHistory.value = [];
    visualEffects.value = [];
    lastCycleReport.value = null;
    nextHistoryId = 1;
    screen.value = "game";

    if (mode === "defenseTutorial") {
      const event = createEvent(
        state,
        "central",
        getEventTemplate(3),
        34,
        "EXERCISE",
      );
      logEvent(event);
      addLog(
        "INSTRUCTOR",
        "Blue Command training loaded. Follow the highlighted response sequence.",
      );
      cycleBaseline = captureCycleBaseline(state);
      return;
    }

    if (mode === "offenseTutorial") {
      addLog(
        "INSTRUCTOR",
        "Red Cell training loaded. All offensive effects are abstract exercise variables.",
      );
      cycleBaseline = captureCycleBaseline(state);
      return;
    }

    addLog(
      "SYSTEM",
      `Exercise configured: ${state.config.profile.toUpperCase()} // OBJECTIVE ${state.config.objective.toUpperCase()} // BLUE ${state.config.blueController.toUpperCase()} // RED ${state.config.redController.toUpperCase()}.`,
    );
    cycleBaseline = captureCycleBaseline(state);
    scheduleAiTurn();
  }

  function replay(): void {
    startGame(state.mode, state.config);
  }

  function selectRegion(regionId: string): void {
    if (!isHumanTurn.value) return;
    if (!tutorialAllows("region", regionId)) return;
    getRegion(regionId);
    state.selectedRegionId = regionId;
    state.selectedActionId = null;
    advanceTutorial("region");
  }

  function selectAction(actionId: ActionId): void {
    if (!state.selectedRegionId || !isHumanTurn.value) return;
    if (!tutorialAllows("action", actionId)) return;
    if (!actionAvailable(actionId)) return;
    state.selectedActionId = actionId;
    advanceTutorial("action");
  }

  function commitOrder(): void {
    if (
      !state.selectedRegionId ||
      !state.selectedActionId ||
      state.locked
    ) {
      return;
    }
    state.locked = true;
    if (activeController.value === "human") {
      if (!tutorialAllows("commit")) {
        state.locked = false;
        return;
      }
      advanceTutorial("commit");
    }

    if (state.activeSide === "red") {
      commitRedOrder(
        state.selectedRegionId,
        state.selectedActionId as OffenseActionId,
      );
    } else {
      commitBlueOrder(
        state.selectedRegionId,
        state.selectedActionId as DefenseActionId,
      );
    }
  }

  function commitRedOrder(
    regionId: string,
    actionId: OffenseActionId,
  ): void {
    const action = offenseActions.find(
      (candidate) => candidate.id === actionId,
    );
    const scoreBefore = readScores();
    const result = applyOffenseOrder(state, regionId, actionId);
    const details = withScoreDetail(result.details, scoreBefore);
    addLog("RED COMMAND", result.message, "critical", action?.icon);
    for (const detail of details) {
      addLog("RED ANALYSIS", detail, "", action?.icon);
    }
    if (result.createdEvent) {
      logEvent(result.createdEvent);
    }
    recordHistory({
      actor: "red",
      icon: action?.icon ?? "offense",
      action: action?.name ?? actionId,
      result: result.message,
      details,
      regionId,
    });
    showVisualEffect(
      regionId,
      "red",
      action?.icon ?? "offense",
      action?.name ?? actionId,
    );
    showFlash(result.message, action?.icon ?? "offense");
    transitionToSide("blue");
  }

  function commitBlueOrder(
    regionId: string,
    actionId: DefenseActionId,
  ): void {
    const action = defenseActions.find(
      (candidate) => candidate.id === actionId,
    );
    const scoreBefore = readScores();
    const result = applyDefenseOrder(state, regionId, actionId);
    const details = withScoreDetail(result.details, scoreBefore);
    addLog("BLUE COMMAND", result.message, "warning", action?.icon);
    for (const detail of details) {
      addLog("LAB NET", detail, "", action?.icon);
    }
    recordHistory({
      actor: "blue",
      icon: action?.icon ?? "defense",
      action: action?.name ?? actionId,
      result: result.message,
      details,
      regionId,
    });
    showVisualEffect(
      regionId,
      "blue",
      action?.icon ?? "defense",
      action?.name ?? actionId,
    );
    showFlash(result.message, action?.icon ?? "defense");
    resolutionTimer = setTimeout(
      finishCycle,
      isAiVsAi.value ? 350 : 650,
    );
  }

  function transitionToSide(side: Side): void {
    state.activeSide = side;
    state.selectedRegionId = null;
    state.selectedActionId = null;
    state.locked = false;
    if (side === "blue" && executeReadyContingency()) return;
    scheduleAiTurn();
  }

  function finishCycle(): void {
    resolutionTimer = null;
    const resolvedCycle = state.cycle;
    const result = resolveCycle(state);
    lastCycleReport.value = createCycleReport(
      resolvedCycle,
      result,
      cycleBaseline,
      state,
    );

    for (const event of result.closedEvents) {
      const region = getRegion(event.regionId);
      addLog(
        "ASSESS",
        `${region.code} event closed: ${event.signature}.`,
        event.severity >= 2 ? "critical" : "",
      );
    }
    recordHistory({
      actor: "system",
      icon: "resolve",
      action: "CYCLE RESOLUTION",
      result:
        result.cycleCasualties > 0
          ? `${result.cycleCasualties.toLocaleString("en-US")} casualties recorded.`
          : "No casualties recorded in this cycle.",
      details: [
        `${result.closedEvents.length} event(s) closed.`,
        `${result.preventedCasualties.toLocaleString("en-US")} modeled casualties prevented by protective measures.`,
        result.geographicPressure > 0
          ? `${result.geographicPressure.toLocaleString("en-US")} additional modeled exposure came from weather and linked-sector strain.`
          : "Weather and linked-sector strain added no modeled exposure.",
        `Medical load ${Math.round(state.medicalLoad)}%. Public order ${Math.round(state.order)}%.`,
      ],
      cycle: resolvedCycle,
    });

    if (result.ended) {
      clearSimulationTimers();
      screen.value = "end";
      return;
    }

    setupNextCycle();
    if (replenishAssets(state)) {
      addLog(
        "LOGISTICS",
        "Blue sensor and medical capacity returned to readiness.",
      );
    }
    addLog(
      "LOGISTICS",
      "Red initiative regenerated for the next exercise cycle.",
    );
    cycleBaseline = captureCycleBaseline(state);
    scheduleAiTurn();
  }

  function queueContingency(): void {
    if (
      state.mode !== "exercise" ||
      state.activeSide !== "blue" ||
      !isHumanTurn.value ||
      !state.selectedRegionId ||
      !state.selectedActionId ||
      state.selectedActionId === "hold"
    ) {
      return;
    }
    const actionId = state.selectedActionId as DefenseActionId;
    const action = defenseActions.find(
      (candidate) => candidate.id === actionId,
    );
    if (!action) return;
    const minimumConfidence =
      actionId === "sample" ? 1 : actionId === "shelter" ? 50 : 55;
    state.contingency = {
      regionId: state.selectedRegionId,
      actionId,
      minimumConfidence,
      armedCycle: state.cycle,
    };
    const region = getRegion(state.selectedRegionId);
    addLog(
      "BLUE PLANNING",
      `${action.name} armed for ${region.code} when confidence reaches ${minimumConfidence}%.`,
      "",
      action.icon,
    );
    showFlash(`CONTINGENCY ARMED // ${region.code}`, action.icon);
    state.selectedActionId = null;
  }

  function cancelContingency(): void {
    if (!state.contingency) return;
    state.contingency = null;
    addLog("BLUE PLANNING", "Queued contingency cancelled.");
    showFlash("CONTINGENCY CANCELLED");
  }

  function executeReadyContingency(): boolean {
    const contingency = state.contingency;
    if (!contingency || state.mode !== "exercise") return false;
    const event = state.activeEvents.find(
      (candidate) => candidate.regionId === contingency.regionId,
    );
    if (
      !event ||
      event.confidence < contingency.minimumConfidence
    ) {
      return false;
    }
    const action = defenseActions.find(
      (candidate) => candidate.id === contingency.actionId,
    );
    if (
      !action ||
      state.assets[action.asset] < action.amount
    ) {
      addLog(
        "BLUE PLANNING",
        "Queued contingency cancelled: required asset is unavailable.",
        "warning",
      );
      state.contingency = null;
      return false;
    }

    state.contingency = null;
    state.selectedRegionId = contingency.regionId;
    state.selectedActionId = contingency.actionId;
    state.locked = true;
    const region = getRegion(contingency.regionId);
    addLog(
      "BLUE AUTOMATION",
      `Confidence condition met. Executing ${action.name} for ${region.code}.`,
      "warning",
      action.icon,
    );
    contingencyTimer = setTimeout(() => {
      contingencyTimer = null;
      commitBlueOrder(contingency.regionId, contingency.actionId);
    }, 420);
    return true;
  }

  function setupNextCycle(): void {
    state.selectedActionId = null;
    if (state.mode === "defenseTutorial") {
      state.activeSide = "blue";
      if (tutorialStep.value?.type !== "action") {
        state.selectedRegionId = null;
      }
      setupDefenseTutorialCycle();
    } else {
      state.selectedRegionId = null;
      state.activeSide = "red";
    }
  }

  function setupDefenseTutorialCycle(): void {
    if (state.cycle === 3) {
      const event = createEvent(
        state,
        "coast",
        getEventTemplate(0),
        29,
        "EXERCISE",
      );
      logEvent(event);
      addLog(
        "INSTRUCTOR",
        "Second training inject released. Similar appearance does not imply similar cause.",
      );
    }
    if (state.cycle === 4) {
      const event = createEvent(
        state,
        "delta",
        getEventTemplate(7),
        76,
        "EXERCISE",
      );
      logEvent(event);
      addLog(
        "INSTRUCTOR",
        "Trusted clinical network reports a high-confidence health event in D-COR.",
      );
    }
  }

  function tutorialAllows(
    type: TutorialInput,
    target?: string,
  ): boolean {
    if (
      state.mode !== "defenseTutorial" &&
      state.mode !== "offenseTutorial"
    ) {
      return true;
    }
    const step = tutorialStep.value;
    const allowed =
      step?.type === type && (!step.target || step.target === target);
    if (!allowed) {
      showFlash("INSTRUCTOR: FOLLOW THE HIGHLIGHTED STEP");
    }
    return allowed;
  }

  function advanceTutorial(type: TutorialInput): void {
    if (tutorialStep.value?.type === type) {
      state.tutorialStep += 1;
    }
  }

  function actionAvailable(actionId: ActionId): boolean {
    if (state.activeSide === "blue") {
      const action = defenseActions.find(
        (candidate) => candidate.id === actionId,
      );
      return Boolean(
        action && state.assets[action.asset] >= action.amount,
      );
    }
    const action = offenseActions.find(
      (candidate) => candidate.id === actionId,
    );
    return Boolean(
      action && state.offenseAssets[action.asset] >= action.amount,
    );
  }

  function readScores(): { defense: number; red: number } {
    return {
      defense: state.defenseScore,
      red: state.redScore,
    };
  }

  function withScoreDetail(
    details: readonly string[],
    before: { defense: number; red: number },
  ): string[] {
    const scoreDetail = readScoreDelta(state, before);
    return scoreDetail ? [...details, scoreDetail] : [...details];
  }

  function scheduleAiTurn(): void {
    if (
      activeController.value !== "ai" ||
      !state.autoplay ||
      state.locked ||
      screen.value !== "game"
    ) {
      return;
    }
    if (aiTimer) clearTimeout(aiTimer);
    aiTimer = setTimeout(runAiTurn, state.aiDelay);
  }

  function runAiTurn(): void {
    aiTimer = null;
    if (
      activeController.value !== "ai" ||
      !state.autoplay ||
      state.locked
    ) {
      return;
    }

    if (state.activeSide === "red") {
      const move = chooseOffenderMove(state);
      if (!move) {
        addLog("WOPR-RED", "No admissible pressure order. Holding initiative.");
        recordHistory({
          actor: "red",
          icon: "hold",
          action: "HOLD INITIATIVE",
          result: "No admissible Red Cell order.",
        });
        transitionToSide("blue");
        return;
      }
      state.selectedRegionId = move.regionId;
      state.selectedActionId = move.actionId;
      const region = getRegion(move.regionId);
      const action = offenseActions.find(
        (candidate) => candidate.id === move.actionId,
      );
      addLog(
        "WOPR-RED",
        `Doctrine selected ${action?.name ?? move.actionId} for ${region.code}.`,
        "",
        action?.icon,
      );
    } else {
      const move = chooseDefenderMove(state);
      if (!move) {
        addLog("WOPR-BLUE", "No admissible response. Holding defensive assets.");
        recordHistory({
          actor: "blue",
          icon: "hold",
          action: "HOLD ASSETS",
          result: "No admissible Blue Command response.",
        });
        state.locked = true;
        resolutionTimer = setTimeout(finishCycle, 300);
        return;
      }
      state.selectedRegionId = move.regionId;
      state.selectedActionId = move.actionId;
      const region = getRegion(move.regionId);
      const action = defenseActions.find(
        (candidate) => candidate.id === move.actionId,
      );
      addLog(
        "WOPR-BLUE",
        `Doctrine selected ${action?.name ?? move.actionId} for ${region.code}.`,
        "",
        action?.icon,
      );
    }

    aiTimer = setTimeout(
      commitOrder,
      Math.max(180, state.aiDelay * 0.28),
    );
  }

  function toggleAutoplay(): void {
    if (!isAiVsAi.value) return;
    state.autoplay = !state.autoplay;
    addLog(
      "OBSERVER",
      state.autoplay
        ? "Autonomous execution resumed."
        : "Autonomous execution paused.",
    );
    if (state.autoplay) {
      scheduleAiTurn();
    } else if (aiTimer) {
      clearTimeout(aiTimer);
      aiTimer = null;
    }
  }

  function cycleAiSpeed(): void {
    state.aiSpeedIndex = (state.aiSpeedIndex + 1) % AI_SPEEDS.length;
    const speed = AI_SPEEDS[state.aiSpeedIndex] ?? AI_SPEEDS[0];
    state.aiDelay = speed.delay;
    if (state.autoplay) scheduleAiTurn();
  }

  function handleKeydown(event: KeyboardEvent): void {
    if (event.key.toLowerCase() === "h") {
      helpOpen.value = true;
      return;
    }
    if (event.key === "Escape") {
      helpOpen.value = false;
      return;
    }
    if (screen.value !== "game") return;
    if (event.key.toLowerCase() === "m") {
      showModeScreen();
      return;
    }
    if (event.code === "Space" && isAiVsAi.value) {
      event.preventDefault();
      toggleAutoplay();
      return;
    }
    if (event.key.toLowerCase() === "c" && state.activeSide === "blue") {
      if (state.contingency && !state.selectedActionId) {
        cancelContingency();
      } else {
        queueContingency();
      }
      return;
    }

    const region = regions[Number(event.key) - 1];
    if (region) selectRegion(region.id);

    const action = activeActions.value.find(
      (candidate) =>
        candidate.key.toLowerCase() === event.key.toLowerCase(),
    );
    if (action) selectAction(action.id);
    if (event.key === "Enter") commitOrder();
  }

  function addLog(
    source: string,
    message: string,
    level: LogEntry["level"] = "",
    icon: IconName = "system",
  ): void {
    logs.value.unshift({
      id: nextLogId++,
      day: `D+${String(Math.floor((state.cycle - 1) / 4)).padStart(2, "0")}`,
      source,
      icon,
      message,
      level,
    });
  }

  function recordHistory(
    input: Omit<Parameters<typeof createHistoryEntry>[1], "id">,
  ): void {
    turnHistory.value.push(
      createHistoryEntry(state, {
        ...input,
        id: nextHistoryId++,
      }),
    );
  }

  function logEvent(event: ActiveEvent | null): void {
    if (!event) return;
    const region = getRegion(event.regionId);
    addLog(
      region.code,
      event.signal,
      event.severity >= 2 ? "warning" : "",
      "event",
    );
  }

  function showVisualEffect(
    regionId: string,
    side: Side | "system",
    icon: IconName,
    label: string,
  ): void {
    const id = nextVisualEffectId++;
    visualEffects.value.push({ id, regionId, side, icon, label });
    const timer = setTimeout(() => {
      visualEffects.value = visualEffects.value.filter(
        (effect) => effect.id !== id,
      );
      visualEffectTimers.delete(timer);
    }, 1_650);
    visualEffectTimers.add(timer);
  }

  function showFlash(
    message: string,
    icon: IconName = "system",
  ): void {
    flashMessage.value = message;
    flashIcon.value = icon;
    if (flashTimer) clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      flashMessage.value = "";
      flashTimer = null;
    }, 560);
  }

  function clearSimulationTimers(): void {
    if (aiTimer) clearTimeout(aiTimer);
    if (resolutionTimer) clearTimeout(resolutionTimer);
    if (contingencyTimer) clearTimeout(contingencyTimer);
    for (const timer of visualEffectTimers) clearTimeout(timer);
    visualEffectTimers.clear();
    aiTimer = null;
    resolutionTimer = null;
    contingencyTimer = null;
  }

  onBeforeUnmount(() => {
    clearSimulationTimers();
    if (flashTimer) clearTimeout(flashTimer);
  });

  return {
    screen,
    state,
    setupConfig,
    logs: readonly(logs),
    turnHistory: readonly(turnHistory),
    visualEffects: readonly(visualEffects),
    flashMessage: readonly(flashMessage),
    flashIcon: readonly(flashIcon),
    lastCycleReport: readonly(lastCycleReport),
    helpOpen,
    program,
    selectedRegion,
    selectedEvent,
    tutorialSteps,
    tutorialStep,
    assessment,
    aiSpeedLabel,
    isContest,
    isAiVsAi,
    activeActions,
    isHumanTurn,
    showModeScreen,
    chooseProgram,
    startConfiguredExercise,
    replay,
    selectRegion,
    selectAction,
    commitOrder,
    queueContingency,
    cancelContingency,
    toggleAutoplay,
    cycleAiSpeed,
    handleKeydown,
  };
}

interface CycleBaseline {
  trust: number;
  intel: number;
  defenseScore: number;
  redScore: number;
}

function captureCycleBaseline(state: GameState): CycleBaseline {
  return {
    trust: state.assets.trust,
    intel: state.intel,
    defenseScore: state.defenseScore,
    redScore: state.redScore,
  };
}

function createCycleReport(
  cycle: number,
  result: ReturnType<typeof resolveCycle>,
  baseline: CycleBaseline,
  state: GameState,
): CycleReport {
  const prevented = result.preventedCasualties;
  const casualties = result.cycleCasualties;
  return {
    cycle,
    casualties,
    preventedCasualties: prevented,
    trustSpent: Math.max(0, baseline.trust - state.assets.trust),
    intelChange: Math.round(state.intel - baseline.intel),
    defenseScoreChange: Math.round(
      state.defenseScore - baseline.defenseScore,
    ),
    redScoreChange: Math.round(state.redScore - baseline.redScore),
    closedEvents: result.closedEvents.length,
    geographicPressure: result.geographicPressure,
    summary:
      prevented > casualties
        ? "Protective measures prevented more modeled harm than reached the population."
        : casualties > 0
          ? "Residual exposure exceeded the effect of committed protection."
          : "No population loss was recorded during this cycle.",
  };
}

function readScoreDelta(
  state: GameState,
  before: { defense: number; red: number },
): string | null {
  const defenseDelta = Math.round(state.defenseScore - before.defense);
  const redDelta = Math.round(state.redScore - before.red);
  if (defenseDelta === 0 && redDelta === 0) return null;
  return `SCORE CHANGE // DEFENSE ${formatSigned(defenseDelta)} // RED ${formatSigned(redDelta)}`;
}

function formatSigned(value: number): string {
  return value >= 0 ? `+${value}` : String(value);
}

function normalizeConfig(config: ScenarioConfig): ScenarioConfig {
  if (config.profile === "defense") {
    return { ...config, redController: "ai" };
  }
  if (config.profile === "offense") {
    return { ...config, blueController: "ai" };
  }
  return { ...config };
}
