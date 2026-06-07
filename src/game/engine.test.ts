import { describe, expect, it } from "vitest";

import {
  applyOffenseOrder,
  applyDefenseOrder,
  assessGame,
  chooseDefenderMove,
  chooseOffenderMove,
  createEvent,
  createInitialState,
  getEventTemplate,
  getObjectiveStatus,
  resolveCycle,
} from "./engine";

describe("two-seat game engine", () => {
  it("configures defensive and offensive tutorials with the correct seats", () => {
    const defense = createInitialState("defenseTutorial", 1);
    const offense = createInitialState("offenseTutorial", 1);

    expect(defense.activeSide).toBe("blue");
    expect(defense.config.blueController).toBe("human");
    expect(defense.maxCycles).toBe(4);
    expect(offense.activeSide).toBe("red");
    expect(offense.config.redController).toBe("human");
    expect(offense.maxCycles).toBe(4);
  });

  it("turns a defensive sample into actionable confidence", () => {
    const state = createInitialState("defenseTutorial", 11);
    const event = createEvent(
      state,
      "central",
      getEventTemplate(3),
      30,
    );

    const result = applyDefenseOrder(state, "central", "sample");

    expect(event?.sampled).toBe(true);
    expect(event?.confidence).toBeGreaterThanOrEqual(72);
    expect(state.defenseScore).toBe(8);
    expect(result.details[0]).toContain("DELIBERATE RELEASE SUSPECTED");
  });

  it("makes an early shelter order materially reduce casualties", () => {
    const baseline = createInitialState("defenseTutorial", 41);
    createEvent(baseline, "central", getEventTemplate(6), 70);
    const protectedState = structuredClone(baseline);

    applyDefenseOrder(protectedState, "central", "shelter");

    expect(resolveCycle(protectedState).cycleCasualties).toBeLessThan(
      resolveCycle(baseline).cycleCasualties * 0.5,
    );
  });

  it("reports modeled prevention and linked-sector geography pressure", () => {
    const state = createInitialState("exercise", 47);
    createEvent(state, "central", getEventTemplate(3), 70);
    createEvent(state, "coast", getEventTemplate(1), 65);
    applyDefenseOrder(state, "central", "shelter");

    const result = resolveCycle(state);

    expect(result.preventedCasualties).toBeGreaterThan(0);
    expect(result.geographicPressure).toBeGreaterThan(0);
  });

  it("keeps Red Cell orders abstract while changing strategic state", () => {
    const state = createInitialState("offenseTutorial", 19);

    const result = applyOffenseOrder(state, "coast", "pressure");

    expect(result.createdEvent?.signature).toBe("ABSTRACT SYSTEM PRESSURE");
    expect(result.createdEvent?.source).toBe("RED CELL");
    expect(state.attribution).toBeGreaterThan(8);
    expect(state.redScore).toBe(4);
  });

  it("makes concentrated pressure trade score for attribution and escalation", () => {
    const state = createInitialState("offenseTutorial", 23);
    const originalEscalation = state.escalation;

    applyOffenseOrder(state, "north", "surge");

    expect(state.redScore).toBe(8);
    expect(state.attribution).toBe(26);
    expect(state.escalation).toBe(originalEscalation - 1);
  });

  it("uses the selected doctrines in both autonomous seats", () => {
    const state = createInitialState("exercise", 71, {
      profile: "both",
      objective: "balanced",
      blueController: "ai",
      redController: "ai",
      blueDoctrine: "evidence",
      redDoctrine: "deception",
    });

    const redMove = chooseOffenderMove(state);
    expect(redMove).not.toBeNull();

    createEvent(state, "coast", getEventTemplate(1), 35, "RED CELL");
    expect(chooseDefenderMove(state)).toMatchObject({
      regionId: "coast",
      actionId: "sample",
    });
  });

  it("adapts autonomous doctrine weights to repeated player behavior", () => {
    const redState = createInitialState("exercise", 73);
    applyDefenseOrder(redState, "north", "shelter");
    applyDefenseOrder(redState, "west", "shelter");
    chooseOffenderMove(redState);
    expect(redState.opponentStatus).toContain(
      "repeated protective warnings",
    );

    const blueState = createInitialState("exercise", 79);
    applyOffenseOrder(blueState, "north", "feint");
    applyOffenseOrder(blueState, "coast", "feint");
    chooseDefenderMove(blueState);
    expect(blueState.opponentStatus).toContain("repeated deception");
  });

  it("tracks explicit mission objective progress", () => {
    const state = createInitialState("exercise", 83, {
      profile: "both",
      objective: "preserveOrder",
      blueController: "human",
      redController: "ai",
      blueDoctrine: "evidence",
      redDoctrine: "deception",
    });

    expect(getObjectiveStatus(state)).toMatchObject({
      name: "CIVIL CONTINUITY",
      favorable: true,
    });
    state.order = 40;
    expect(getObjectiveStatus(state).favorable).toBe(false);
  });

  it("returns dedicated assessments for both tutorials", () => {
    expect(assessGame(createInitialState("defenseTutorial", 1)).title).toBe(
      "INSTRUCTION COMPLETE",
    );
    expect(assessGame(createInitialState("offenseTutorial", 1)).title).toBe(
      "RED CELL INSTRUCTION COMPLETE",
    );
  });
});
