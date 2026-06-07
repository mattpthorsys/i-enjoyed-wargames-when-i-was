# Theaterwide Biotoxic and Chemical Warfare

A fictional two-seat crisis-management game inspired by cold-war command
terminals and vector displays. Blue Command interprets uncertain reports and
allocates civil-defense assets. Red Cell applies abstract exercise pressure,
feints, and information effects while managing attribution and escalation.

All locations, agents, quantities, and hostile actions are abstract simulation
variables. The project contains no operational guidance for causing chemical
or biological harm.

## Technology

- Vue 3
- TypeScript with strict compiler settings
- Vite
- Vitest and Vue Test Utils
- Native SVG for the theater display

Vue was selected because the interface is a set of reactive, state-dependent
panels. The simulation rules remain ordinary TypeScript and do not depend on
Vue, making them straightforward to test or reuse.

## Run Locally

```powershell
npm install
npm run dev
```

Create and inspect a production build:

```powershell
npm run build
npm run preview
```

Run the automated tests:

```powershell
npm test
```

## Programs

- **Defensive Walkthrough:** verification, shelter, medical response, and trust.
- **Offensive Walkthrough:** abstract probing, feints, pressure, attribution,
  and escalation with WOPR-BLUE responding.
- **Theater Exercise:** choose Defense, Offense, or Combined.

The configurable exercise has two seats:

- **Blue Command:** Human or WOPR, using Evidence-led or Protection-first doctrine.
- **Red Cell:** Human or WOPR, using Deception or Pressure doctrine.

Set both seats to WOPR to observe AI against AI. Set both to Human for local
hot-seat play.

## After-Action Ledger

Every Red order, Blue response, AI hold, and cycle resolution is stored in a
chronological ledger. At the end of the exercise, select any row to inspect the
acting side's controller, doctrine, score, resources, risk, and theater
conditions exactly as they stood after that moment.

## Controls

- `1`-`6`: select a sector
- `Q`-`Y`: select an order
- `Enter`: commit the selected order
- `H`: open command help
- `M`: return to program selection
- `Space`: pause or resume AI observation

## Project Structure

```text
src/
  components/       Vue components, including scenario and seat configuration
  composables/      Session orchestration, timers, logs, and input handling
  game/
    data.ts         Static programs, regions, actions, events, and tutorial
    engine.ts       Two-seat rules and Blue/Red AI decisions
    types.ts        Shared domain types
  styles/           Global CRT, terminal, layout, and responsive styling
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for design decisions and safe
extension points.
