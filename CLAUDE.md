# CLAUDE.md

## What this is

`workoutApp` is an offline-first React Native (Expo) Android app: a Renaissance-Periodization-style hypertrophy training tracker (mesocycle/program planning, active-workout logging with auto-regulation and rest timers, 1RM/volume-landmark progress analytics, bodyweight and nutrition/cardio logging). No server — all data lives in a local SQLite database via `expo-sqlite`.

## Architecture — see `Plan.md` for the full spec

Each script must be runned using npm run <script>. The npx should be only used for external tools that are not required on the project

`Plan.md` at the repo root is the authoritative implementation plan and should be read before making structural changes. It defines, in detail:

- **Project structure** (§1) — the `src/` layout: `theme/`, `db/`, `repositories/`, `domain/` (pure business-logic formulas), `store/` (Zustand), `navigation/`, `screens/`, `components/`, `sheets/`.
- **SQLite schema** (§2) — all tables (mesocycle, workout_templates, workout_sessions, session_sets, cardio_sessions, bodyweight_entries, nutrition_entries, etc.), with a note that `mesocycle` and `nutrition_goals` are singleton rows and `mesocycle_day_programs` is *not* foreign-keyed to a mesocycle id (must be cleared when a new mesocycle is created).
- **State management** (§3) — two Zustand stores: `domainStore` (SQLite-backed, actions call repositories) and `uiStore` (ephemeral/session state only, never persisted). Screens call store actions, never repositories directly; repositories are the only place raw SQL lives.
- **Explicit design decisions** (§4) — a table resolving every ambiguity in the original design spec (e.g. weekly training volume and the training streak are *derived* from session dates at read time, not persisted counters; the auto-regulation checkin delta is actually applied to the workout, not just displayed as a note). Follow these resolutions rather than re-deriving your own when implementing the corresponding feature.
- **Navigation** (§5) — bottom tabs (Dashboard/Train/Progress/Nutrition/Profile) + a native-stack inside Train; the Nutrition tab and Train's Cardio button both deep-link into Profile's internal section state and must return to their origin tab, not always to the Profile menu.
- **Theme tokens** (§6), **font bundling** (§7), **icon SVG paths** (§8), **BottomSheet/RestTimerOverlay component design** (§9), and **exact business-logic formulas to port** (§10 — target RIR schedule, estimated 1RM, warmup-set ramp, macro/volume/streak calculations) are all specified precisely there; don't reinvent them.
- **Phased build order** (§11) and a **smoke-test checklist** (§12) for verifying the app end-to-end.

### Implementation status

Phases 0–10 of Plan.md §11 are complete: scaffold, theme/UI kit, SQLite layer,
domain layer, stores/navigation shell, Dashboard, Train's full logging loop
(mesocycle/templates/checkin/active-workout/rest-timer/summary), the Progress
tab, all five Profile sections, and the phase-10 polish pass (Android
hardware back, `eas.json` build profiles, a color/spacing/radius and Zustand
selector audit). Phase 11 (`Plan.md` §11 item 11) is intentionally deferred,
not built: local push scheduling, editable Preferences/settings, editable
per-user MEV/MAV/MRV, and history pagination beyond the current `LIMIT`s.

Run `Plan.md` §12's smoke-test checklist end to end after any schema change
or structural refactor. Keep `Plan.md` and this file in sync going forward:
when a deferred item above gets built, move it out of this list and, if it
changes the phased plan, update `Plan.md` §11 too.

## Development commands

- `npm start` — start the Expo dev server (Metro).
- `npm run android` — start the dev server and open on a connected Android
  device/emulator.
- `npm run ios` / `npm run web` — same, for iOS/web (secondary targets; the
  app is built and tested primarily against Android).
- `npx expo run:android` — build and install a real debug APK via Gradle,
  closer to a release build than Expo Go.
- `npm run test` — run the Jest suite (`jest-expo` preset,
  `@testing-library/react-native`). Every component has a unit test, every
  screen has an integration test — see `docs/standards/code-comments.md` and
  the existing `*.test.tsx` files for the established conventions before
  adding new ones.
- `npm run tsc` — typecheck the whole project (`strict: true`). Run this and
  `npm run test` before considering any change done.
- `npm run expo-doctor` — validate the Expo project config/dependencies.

## Language Standards

**This is a required step, not background context. Before producing any output,
identify its artifact type in the table below and READ the matching standard
file. Read it first — do not write from memory, from the file's title, or from a
summary of it. These files are short; reading one costs a single tool call.**

| Artifact type | Read this file before writing |
| ------------- | ----------------------------- |
| Common outputs & suggestions — including **every chat answer**: explanations, analysis, recommendations, plans, summaries, review findings | [`docs/standards/general-technical-writing.md`](docs/standards/general-technical-writing.md) |
| Software requirements | [`docs/standards/software-requirements.md`](docs/standards/software-requirements.md) (ISO/IEC/IEEE 29148 + RFC 2119/8174) |
| Programming documentation — READMEs, guides, ADRs, `.feature-plan.md` files | [`docs/standards/programming-documentation.md`](docs/standards/programming-documentation.md) (Google Developer Documentation Style Guide) |
| Code comments | [`docs/standards/code-comments.md`](docs/standards/code-comments.md) |

Row 1 is the default and applies to the majority of turns. A conversational
reply is a covered artifact — "the user just asked a question" is not an
exemption. If a turn produces more than one artifact type (e.g. code with
comments plus an explanation of it), read every standard that applies.

Do not apply one language standard to all software artifacts.

If you produce output without having read the applicable standard, say so
explicitly in that turn rather than letting it pass silently.

## Coding standards 
These standards are the autoritative rules for code implementation:

- Typescript files must use `type` instead of `interface`
- UseEffects and other re-rendering techniques should be avoided at all cost, only when strictly required
- Always plan before writting code and identify error/performance issues before writting the code
- There is no code written without a test covering it
    - components must have unit tests
    - screens must have integration tests

