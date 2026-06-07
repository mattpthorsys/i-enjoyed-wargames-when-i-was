# Architecture

## Design Goals

1. Keep simulation rules understandable and testable.
2. Keep visual components concerned with presentation and user intent.
3. Preserve deterministic scenarios when a seed is supplied.
4. Treat Red Cell behavior as abstract game pressure, never as a model of real
   harmful materials, quantities, delivery, or targeting.

## Layers

### Domain data

`src/game/data.ts` contains immutable definitions for programs, regions,
actions, fictional events, the boot sequence, and tutorial steps. New content
usually starts here.

### Simulation engine

`src/game/engine.ts` contains the rules that change `GameState`:

- seeded random event selection
- Red Cell pressure and Blue response selection
- defensive and offensive order costs and effects
- casualty and public-order resolution
- selectable Blue and Red AI doctrines
- final assessment

The engine imports no Vue APIs. Functions accept an explicit state object and
return useful results for logs and tests.

`src/game/history.ts` creates immutable after-action snapshots. The ledger does
not reconstruct old statistics from current state; every entry owns the values
captured immediately after its order or resolution.

### Session orchestration

`src/composables/useGame.ts` connects the engine to a live session. It owns:

- current screen
- command and intelligence logs
- tutorial input restrictions
- alternating Red and Blue command phases
- delayed cycle resolution
- autonomous observation timing
- keyboard handling

Timers stay here because they are presentation pacing, not simulation rules.

### Components

Components are deliberately narrow. They receive typed props and emit user
intent such as `selectRegion`, `selectAction`, or `commit`. They do not
calculate casualties or inspect hidden event information.

## Extending the Game

### Add an event

Add a fictional `EventTemplate` to `eventDeck` in `src/game/data.ts`. Keep the
description at the strategic or civil-defense level.

### Add an action

1. Extend `DefenseActionId` or `OffenseActionId` in `src/game/types.ts`.
2. Add its definition to `defenseActions` or `offenseActions`.
3. Add its effect to `applyDefenseOrder` or `applyOffenseOrder`.
4. Add engine tests for cost, benefit, and false-positive behavior.
5. Decide whether the appropriate autonomous doctrine may select it.

### Add a program

Extend `GameMode`, add a `ProgramDefinition`, and initialize its event sequence
inside `startGame` in the composable.

### Add an AI doctrine

Add the doctrine id to the appropriate type, expose it in `ScenarioSetup.vue`,
and adjust candidate scoring in `chooseDefenderMove` or `chooseOffenderMove`.
Doctrines should change priorities, not gain access to hidden information.

## Testing Strategy

Engine tests use fixed seeds and direct state inspection. Component tests
verify rendering and emitted intent. A production build then exercises Vue's
template type checking and Vite's complete module graph.
