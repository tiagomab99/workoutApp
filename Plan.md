# Implementation Plan: workoutApp — offline RN/Expo Android hypertrophy trainer

## Context

The repo (`workoutApp`) is currently empty (just a README). The user imported a UI/behavior spec from a Claude Design prototype — `Workout App.dc.html` in the `claude.ai/design` project "Workout App Design Planning" (project id `a0b6a3b1-...`), plus its imported `styles.css` (design-system tokens, mostly unused by the actual screens) and `android-frame.jsx`/`support.js` (design-tool scaffolding, not app code). That prototype is a single declarative template + a JS `Component` class (`state` + `renderVals()`) that fully specifies a Renaissance-Periodization-style hypertrophy training tracker: mesocycle/program planning, an active-workout logger with auto-regulation and rest timers, progress analytics (1RM trend, MEV/MAV/MRV volume landmarks), bodyweight tracking, and nutrition/cardio logging.

The ask is to build this as a **real, installable Android app**, in **React Native (Expo)**, that works **fully offline** with a **local SQLite database** — no server, no network calls at runtime. This plan turns the prototype's template + JS logic into a from-scratch Expo/TypeScript project structure, SQLite schema, and phased build order. Decisions already confirmed with the user: **Expo managed workflow**, and the app **ships blank** on first install (no seeded demo data — only static reference constants like exercise presets are built in).

---

## 1. Project Structure

```
workoutApp/
  App.tsx
  app.json  babel.config.js  tsconfig.json  package.json
  src/
    theme/tokens.ts              # colors, radius, spacing, typography (source-accurate, see §7)
    fonts/loadFonts.ts
    db/
      client.ts                  # openDatabaseAsync + migrateDbIfNeeded()
      migrations.ts               # versioned SQL migrations (schema in §3)
    repositories/
      mesocycleRepository.ts templateRepository.ts sessionRepository.ts
      lastWorkingWeightsRepository.ts lastSessionSetsRepository.ts
      bodyweightRepository.ts cardioRepository.ts nutritionRepository.ts
    domain/
      constants.ts                # MUSCLE_GROUPS, EXERCISE_PRESETS, CARDIO_PRESETS, HIGH_FATIGUE_CARDIO, DAY_LABELS, volume landmarks
      rir.ts oneRepMax.ts warmup.ts restSeconds.ts finishWorkout.ts
      autoRegulation.ts volume.ts streak.ts bodyweight.ts sparkline.ts macros.ts dateWeek.ts
      __tests__/*.test.ts
    store/
      uiStore.ts                  # ephemeral/session state (Zustand)
      domainStore.ts               # in-memory mirror of SQLite, actions call repositories
    navigation/
      RootNavigator.tsx BottomTabNavigator.tsx TrainStackNavigator.tsx types.ts
    screens/
      Dashboard/DashboardScreen.tsx
      Train/TrainHomeScreen.tsx Train/TemplatesScreen.tsx
      Train/ActiveWorkoutScreen.tsx Train/SummaryScreen.tsx
      Progress/ProgressScreen.tsx Progress/AnalyticsTab.tsx Progress/VolumeTab.tsx
      Profile/ProfileScreen.tsx
      Profile/sections/{ProfileMenuSection,NutritionSection,BodyWeightSection,CardioSection,NotificationsSection,PreferencesSection}.tsx
    components/
      Card.tsx Button.tsx TextField.tsx NumberField.tsx EmptyState.tsx
      SegmentedControl.tsx Stepper.tsx Sparkline.tsx LineChart.tsx DonutChart.tsx
      VolumeBar.tsx ProgressBar.tsx BottomSheet.tsx
      icons/ (TabDashboardIcon, TabTrainIcon, TabProgressIcon, TabNutritionIcon,
               TabProfileIcon, BellIcon, ChevronExpandIcon, PlusIcon, MinusIcon,
               CheckIcon, ClockIcon, SparkleIcon) — exact paths, see §9
    sheets/
      OverlayHost.tsx CheckinSheet.tsx AddExerciseSheet.tsx
      MesocycleSetupSheet.tsx TemplateBuilderSheet.tsx GoalsEditorSheet.tsx
      RestTimerOverlay.tsx
    utils/format.ts
```

---

## 2. SQLite Schema (`src/db/migrations.ts`, migration `001_initial`)

Managed via `expo-sqlite`'s `openDatabaseAsync` + `PRAGMA user_version` migration runner, executed once in `db/client.ts` before navigation renders.

```sql
CREATE TABLE mesocycle (                       -- singleton (id=1); absent row = "no mesocycle yet"
  id INTEGER PRIMARY KEY CHECK (id = 1),
  name TEXT NOT NULL, goal TEXT NOT NULL DEFAULT '',
  week INTEGER NOT NULL DEFAULT 1, total_weeks INTEGER NOT NULL, deload_week INTEGER NOT NULL,
  rir_schedule TEXT NOT NULL CHECK (rir_schedule IN ('hypertrophy','strength')),
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);

CREATE TABLE workout_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE template_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id INTEGER NOT NULL REFERENCES workout_templates(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,        -- matches EXERCISE_PRESETS[i].name (static constant, not its own table)
  target_sets INTEGER NOT NULL, rest_seconds INTEGER NOT NULL, position INTEGER NOT NULL
);

CREATE TABLE mesocycle_day_programs (              -- NOT scoped by mesocycle_id (singleton design)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  week INTEGER NOT NULL, day_index INTEGER NOT NULL CHECK (day_index BETWEEN 0 AND 6), -- 0=Mon..6=Sun
  template_id INTEGER REFERENCES workout_templates(id) ON DELETE SET NULL,  -- NULL = Rest
  UNIQUE(week, day_index)
);
-- IMPORTANT: when "Save Mesocycle" creates a brand-new mesocycle (not editing the existing one),
-- DELETE FROM mesocycle_day_programs first — otherwise stale day-assignments from a previous,
-- now-replaced mesocycle would silently reappear (schedule isn't foreign-keyed to a mesocycle id).

CREATE TABLE workout_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL,          -- ISO 'YYYY-MM-DD'
  template_id INTEGER REFERENCES workout_templates(id) ON DELETE SET NULL,
  total_sets INTEGER NOT NULL, avg_rir REAL, duration_min INTEGER NOT NULL,
  auto_reg_delta INTEGER,             -- -1 | 0 | 1, null if no checkin
  created_at TEXT NOT NULL
);
CREATE INDEX idx_sessions_date ON workout_sessions(date);

CREATE TABLE session_exercise_results (            -- snapshot at finish-time (targetRIR may change later)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL, est_1rm REAL, action_text TEXT NOT NULL,
  sets_count INTEGER NOT NULL, position INTEGER NOT NULL
);

CREATE TABLE session_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL, weight REAL NOT NULL, reps INTEGER NOT NULL, rir INTEGER,
  is_extra INTEGER NOT NULL DEFAULT 0, position INTEGER NOT NULL
);
CREATE INDEX idx_session_sets_exercise ON session_sets(exercise_name);

CREATE TABLE cardio_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER REFERENCES workout_sessions(id) ON DELETE CASCADE,   -- NULL = standalone (Cardio screen)
  date TEXT NOT NULL, type TEXT NOT NULL,          -- CARDIO_PRESETS name, or 'Padel' (cardio-log-only option)
  duration_min REAL NOT NULL, avg_hr INTEGER, distance_km REAL, created_at TEXT NOT NULL
);
CREATE INDEX idx_cardio_date ON cardio_sessions(date);

CREATE TABLE last_working_weights (          -- pre-fills workingWeight when an exercise is next added
  exercise_name TEXT PRIMARY KEY, weight REAL NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE last_session_sets (             -- "Set History" shown inside the active workout card
  exercise_name TEXT NOT NULL, position INTEGER NOT NULL,
  weight REAL NOT NULL, reps INTEGER NOT NULL, rir INTEGER,
  PRIMARY KEY (exercise_name, position)
);   -- fully replaced (DELETE then INSERT) per exercise on each finishWorkout

CREATE TABLE bodyweight_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, weight REAL NOT NULL, date TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE INDEX idx_bw_date ON bodyweight_entries(date);

CREATE TABLE nutrition_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, meal TEXT NOT NULL,
  calories INTEGER NOT NULL, protein REAL NOT NULL, carbs REAL NOT NULL, fat REAL NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_nutrition_date ON nutrition_entries(date);

CREATE TABLE nutrition_goals (                -- singleton row
  id INTEGER PRIMARY KEY CHECK (id = 1), calories INTEGER NOT NULL, protein REAL NOT NULL, carbs REAL NOT NULL
);
```

**Deliberately not tables** (derived at read time — see §5): weekly `volume.current`, `training_streak`. MEV/MAV/MRV (8/16/22 for every muscle, per source) live as TS constants in `domain/constants.ts`, not user-editable in v1.

All SQL lives in `repositories/*.ts`; screens/stores never issue raw SQL.

---

## 3. State Management

**Zustand**, two stores:

- **`domainStore.ts`** — in-memory mirror of SQLite (mesocycle, templates, current-week day programs, recent sessions, lastWorkingWeights, lastSessionSets, bodyweightEntries, cardioSessions, nutritionEntries/Goals). Actions (`createMesocycle`, `saveTemplate`, `finishWorkout`, `logBodyweight`, …) call a repository, then re-query/patch the relevant slice. Components/screens call store actions only — never repositories directly.
- **`uiStore.ts`** — everything ephemeral (never persisted): `activeTab`, `trainStage`, `openSheet`, `mesoExpanded`, `reorderMode`, `progressSubTab`, `profileSection` + `profileReturnTab`, `nutritionSubTab`, `checkinDraft`/`checkinResult`, `activeWorkoutDraft` (in-progress exercises/sets/cardio fields until Finish Workout commits them), `restTimer` (endAt/remaining/total/paused/nextExerciseName), `bodyweightCompareSelection` (max-2, FIFO), and every sheet's draft (mesoDraft, templateDraft, goalsDraft, cardio/nutrition entry drafts).

**Why Zustand**: the shared-state graph is wide (5 sheets, a nested active-workout draft, cross-tab navigation flags read by many leaf components) — Context would force one big re-render-everything provider or heavy nesting. Zustand gives per-component selector subscriptions with no provider, and cleanly separates persisted-domain vs. ephemeral-UI concerns. Store actions are also trivially unit-testable without React.

---

## 4. Explicit design decisions (resolving every ambiguity in the source spec)

| # | Point | Decision | Why |
|---|---|---|---|
| 1 | Auto-regulation delta | **Actually apply it** (source only shows a cosmetic note). delta −1 removes the last working set of the first exercise in the built draft; +1 duplicates it (unlogged, same prefilled weight). Note banner still shown. | "Note only" is confusing in a real app; this is deterministic and testable. |
| 2 | Warmup sets | **Implement & display** — read-only ramp list (20/50/75/90% of working weight → reps 10/5/3/1, rounded to nearest 2.5) above the working sets, per strength exercise. Not loggable. | Source already computes this (`warmupSets` in `renderVals`) but never renders it — dead code, not a rejected feature. Formula is fully specified. |
| 3 | Weekly volume `current` | **Derive at read time**, not persisted: sum `session_sets` joined to `EXERCISE_PRESETS` (for muscle) for sessions whose `date` falls in the Mon–Sun window containing today (`domain/dateWeek.ts`). | Source's `volume.current` accumulates forever with no reset — a bug relative to real weekly-volume tracking (MEV/MAV/MRV are inherently weekly). |
| 4 | `training_streak` | **Derive, don't persist a counter.** Distinct `workout_sessions.date` DESC, walk backward counting consecutive calendar days from the most recent session date (a >1-day gap breaks it; doesn't require "today" to have a session). | Source's "+1 forever on every finish" isn't a real streak. |
| 5 | Bodyweight "Change" stat | **Redefine as vs. ~7 days ago** (`latest − closest entry ≥7 days before latest`; "–" if none exists). | Source literally compares latest to the very first entry ever recorded, which reads oddly for a long-time user; 7-day comparison matches the adjacent "7-day avg" stat. |
| 6 | Notifications section | **Static, computed-but-not-scheduled rows for v1** (Workout Completed / Weigh-In Reminder / Workout Reminder, driven by real data, no OS push). Local push scheduling (`expo-notifications`, permissions, background triggers) is real scope — explicitly deferred. | Matches source behavior (also purely static); avoids scope creep. |
| 7 | Preferences section | **Static text for v1**, except the **Target RIR Schedule row reads the live mesocycle** (schedule + current week's target). Rest (units, rest-times, RIR scale, auto-reg toggle, warm-up %, deload strategy) stays display-only text. | Matches source's one live-bound field; a full editable-settings table (needs its own migration) is future work. |
| 8 | Workout history cap | **No cap on writes** — SQLite keeps everything. Cap only queries: Dashboard sparkline `LIMIT 12`, Progress > Analytics history `LIMIT 30` (paginate later). | Source's in-memory 12-item cap was a memory-footprint hack that a real DB doesn't need. |
| 9 | Icons | **Recreate the prototype's exact `react-native-svg` paths** (extracted from the source template, see §9) — not a substitute icon library. | The source ships fully-specified line icons; reusing them exactly is both correct and less work than picking substitutes. |
| 10 | Font | `@expo-google-fonts/archivo` (400/600/800) + `expo-font`. Bundled into the APK at build time — zero runtime fetch. | Satisfies "offline" exactly while keeping the exact typeface. |

---

## 5. Navigation

`@react-navigation/native` + `bottom-tabs` + `native-stack` (+ `react-native-screens`/`safe-area-context`/`gesture-handler`).

- **`RootNavigator.tsx`**: `NavigationContainer` → `BottomTabNavigator`, with `OverlayHost` (sheets + rest timer) mounted as an absolute-fill sibling *outside* the tab navigator so overlays sit above the tab bar regardless of active tab.
- **`BottomTabNavigator.tsx`** — 5 tabs: `Dashboard`, `Train` (nested `TrainStackNavigator`), `Progress`, `Nutrition`, `Profile`. `Progress` and `Profile` are single screens that switch internal sections via `uiStore` (mirrors the source's own state machine — this is what makes "return to origin tab" tractable):
  - `Nutrition` tab's `tabPress` calls `e.preventDefault()`, sets `profileSection='nutrition'`, `profileReturnTab='nutrition'`, navigates to `Profile`.
  - Train Home's "Cardio" button sets `profileSection='cardio'`, `profileReturnTab='train'`, navigates to `Profile`.
  - Each Profile section's back-arrow reads `profileReturnTab`: `'profile'` → `profileSection='menu'`; otherwise switch tabs to that origin and reset to `'profile'`.
- **`TrainStackNavigator.tsx`** — real native-stack: `TrainHome → Templates`, `TrainHome → ActiveWorkout → Summary` (true pushes, Android back-gesture support). `ActiveWorkout` route params: `{ templateId, checkinDelta? }`; on mount, builds `uiStore.activeWorkoutDraft` from the template + `last_working_weights` (+ apply delta per §4.1).
- Android hardware back: while a sheet or rest-timer overlay is open, back closes it first (`OverlayHost` owns a `BackHandler`); otherwise default stack/tab behavior.

---

## 6. Theme tokens (`src/theme/tokens.ts`) — values taken directly from the source screens, not the (mostly-unused) light-theme `styles.css`

```ts
export const colors = {
  bg: '#171514', surface: '#1f1c1b', surfaceInput: '#272322',
  text: '#f2efee',
  textMuted: 'rgba(242,239,238,0.5)',      // most common secondary label
  textSubtle: 'rgba(242,239,238,0.6)',      // slightly more prominent secondary (e.g. mesocycle subtitle)
  textFaint: 'rgba(242,239,238,0.4)',       // empty-state copy
  textFainter: 'rgba(242,239,238,0.35)',    // "None yet", disabled-looking accessories
  border: 'rgba(242,239,238,0.14)',         // input borders
  divider: 'rgba(242,239,238,0.08)',        // list-row separators
  trackBg: 'rgba(242,239,238,0.1)',         // progress-bar / volume-bar track
  outline: 'rgba(242,239,238,0.25)',        // secondary-button borders
  accent: '#ec3013', accentSoft: 'rgba(236,48,19,0.14)',   // banners
  accentSecondary: '#ff9783',               // RIR/warning highlight text
} as const;

export const radius = { none: 0, circle: 999, stepper: 8, inputPill: 10 } as const;
// Sharp corners everywhere by default (source design-system radius tokens are all 0);
// the three exceptions above are explicit per-component overrides seen in the markup
// (±stepper buttons, the weight/reps/RIR input pill, circular dots/avatars/timer ring).

export const spacing = { xxs: 4, xs: 6, sm: 8, md: 10, base: 12, lg: 14, xl: 16, xxl: 20, xxxl: 24, section: 32 } as const;
// Screens use ad-hoc pixel values rather than the DS's 4/8/12/16/24/32 scale strictly —
// common paddings observed: screen edges 20px, card padding 12–16px, list-row 12x14,
// input padding 9–11px, inter-element gaps 6/8/10/12/14/16.

export const typography = {
  family: { regular: 'Archivo_400Regular', semibold: 'Archivo_600SemiBold', extrabold: 'Archivo_800ExtraBold' },
  pageTitle: 26,        // Dashboard/Train-home/Progress/Profile-menu h1
  sectionTitle: 22,     // Templates/Active-workout/Nutrition/Cardio/Notifications/Preferences h1
  summaryTitle: 24,     // Workout-Complete h1
  sheetTitle: 18,        // Add-Exercise/Template-Builder sheet h2
  sheetTitleLg: 19,      // Checkin/Mesocycle/Goals sheet h2
  statLarge: 22,          // dashboard stat-card numbers
  statMedium: 18,          // summary/analytics stat numbers
  cardTitle: 15,           // card headline (e.g. last-workout date, exercise name)
  body: 13, bodySmall: 12,
  kicker: 10,              // uppercase section labels, letter-spacing .06–.12em
  timerDigits: 38,
} as const;
```

No `ThemeProvider` — dark-only and static, import tokens directly.

---

## 7. Font bundling

`npx expo install @expo-google-fonts/archivo expo-font expo-splash-screen`. In `App.tsx`: `SplashScreen.preventAutoHideAsync()` at module scope; `useFonts({ Archivo_400Regular, Archivo_600SemiBold, Archivo_800ExtraBold })`; render `null` until loaded; `SplashScreen.hideAsync()` after. All three weights compile into the APK/AAB — no runtime network fetch.

---

## 8. Icons (`src/components/icons/*.tsx`, `react-native-svg`) — exact paths from the source template

- **Bell** (notifications): `viewBox 0 0 24 24`, stroke, `<path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>` + a separate absolutely-positioned 8×8 accent dot (not part of the SVG) when there's an unread item.
- **Tab · Dashboard** (house): `<path d="M3 10l9-7 9 7"/><path d="M5 10v9a1 1 0 001 1h3v-6h6v6h3a1 1 0 001-1v-9"/>`.
- **Tab · Train** (barbell, `fill="currentColor"` not stroke): `<rect x="1.5" y="9" w="3" h="6" rx="1"/><rect x="19.5" y="9" w="3" h="6" rx="1"/><rect x="5.5" y="7" w="2" h="10" rx="1"/><rect x="16.5" y="7" w="2" h="10" rx="1"/><rect x="7.5" y="11" w="9" h="2"/>`.
- **Tab · Progress** (trend line): `<polyline points="3 17 9 11 13 15 21 7"/><polyline points="15 7 21 7 21 13"/>`.
- **Tab · Nutrition** (cup): `<path d="M18 8h1a4 4 0 010 8h-1"/><path d="M2 8h16v9a4 4 0 01-4 4H6a4 4 0 01-4-4z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>`.
- **Tab · Profile** (person): `<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/>`.
  Tab icon color: `colors.accent` when the tab/section is active else `colors.textFaint` — mirrors source's `tabColor` map.
- **Expand chevron** (exercise cards): `<polyline points="6 9 12 15 18 9"/>`, rotated 0↔180deg via `Animated.timing` keyed on `expanded`.
- **Check** (notifications "Workout Completed"): `<polyline points="20 6 9 17 4 12"/>` stroke-width 2.5.
- **Sparkle/reminder** (Weigh-In Reminder icon): 8-point radiating lines — `<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>`.
- **Clock** (Workout Reminder icon): `<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>`.
- **Plus/Minus** (set steppers): simple `+`/`−` glyphs are used as literal text in the source (not SVG) — reuse literal glyphs in a small square button (`radius.stepper`), don't build custom SVGs for these.
- Back-arrow (`←`) and close (`✕`) are plain text glyphs in the source too — reuse as text, not icons.

---

## 9. BottomSheet & RestTimerOverlay

**`BottomSheet.tsx`** — props `visible`, `onClose`, `title?`, `children`, `maxHeightPct=0.84`, `scroll=true`. RN `Modal` (`transparent`, `onRequestClose={onClose}`) with a `Pressable` scrim (`rgba(0,0,0,.6)`) + an `Animated.View` panel pinned to bottom (`translateY` tween ~220ms), `backgroundColor: colors.surface`, sharp corners, `maxHeight` cap, `ScrollView` when `scroll`. No drag-to-dismiss (matches source). All 5 sheets are **always-mounted** inside `sheets/OverlayHost.tsx` (`visible={uiStore.openSheet === '<name>'}`) to avoid remount/scroll-reset churn; each resets its local draft in a `useEffect` on the `false→true` transition.

**`RestTimerOverlay.tsx`** — RN `Modal`, `visible={uiStore.restTimer.active}`. `react-native-svg` `<Circle r={80} strokeWidth={8} strokeDasharray={502.65} strokeDashoffset={502.65*(1-remaining/total)} />` rotated −90°. Timestamp-based countdown (`endAt` stored on start/resume; `remaining` recomputed from `Date.now()` each tick) to avoid `setInterval` drift. Pause freezes `remaining`; Resume sets `endAt = now+remaining`. `+30s` adds 30 to both `remaining` and `total` (keeps ring fill meaningful). Skip stops and dismisses. Auto-starts from `ActiveWorkoutScreen`'s "Save Set" handler with the exercise's `restSeconds` (180 compound / 105 isolation) and the next exercise's name for "Up Next".

---

## 10. Business-logic formulas to port exactly (`src/domain/*.ts`) — unit-test each in isolation before wiring UI

- `getTargetRIR(mesocycle)`: week===deloadWeek → 4; else `schedule[min(week-1, schedule.length-1)]` where schedule = `rirSchedule==='strength' ? [4,3,2,1] : [3,2,1,0]`.
- `est1RM(weight, reps) = weight * (1 + reps/30)`; best (max) per exercise across a session's logged sets.
- `finishWorkout(draft, mesocycle)`: per non-cardio exercise, logged sets = weight&&reps present; best est1RM; recommendation — 0 logged → "No sets logged"; every logged set has reps≥12 AND (rir null or rir≤targetRIR) → "+2.5 kg" (region upper) / "+5 kg" (lower); else "same weight". Carry `workingWeight` (or first logged set's weight) into `last_working_weights`; replace `last_session_sets` for that exercise. Advance `mesocycle.week` (wrap to 1 past `total_weeks`).
- `autoRegulation(checkin)`: soreness≥4 OR energy≤2 OR sleep≤2 → `{delta:-1, text:'High soreness or low recovery signals. Consider reducing one working set today.'}`; soreness≤1 AND energy≥4 AND sleep≥4 AND motivation≥4 → `{delta:+1, text:'Strong recovery across the board. Consider adding one working set today.'}`; else `{delta:0, text:'Recovery looks typical. Proceed as planned.'}`.
- `warmupSets(workingWeight)`: `[0.2,0.5,0.75,0.9].map(p => ({weight: round2_5(workingWeight*p), reps: [10,5,3,1][i]}))`.
- `restSeconds(type) = type==='compound' ? 180 : 105`.
- `stepperDeltas`: weight ±2.5 (min 0), reps ±1 (min 0), RIR ±1 (min 0, max 5).
- `sparklinePoints(values, w, h)`: min/max-normalize into an SVG polyline point string.
- `macros(entries)`: kcal = protein·4 + carbs·4 + fat·9; %protein/%carbs/%fat of total; render as two stacked SVG arc strokes (no CSS conic-gradient in RN).
- `bodyweightStats(entries)`: 7-day avg = mean of last min(7,N); change = latest − closest entry ≥7 days prior (§4.5).
- `weeklyVolume(sessions, weekWindow)` / `trainingStreak(sessionDates)`: per §4.3/§4.4.

---

## 11. Phased build order (verify at each phase before moving on)

0. **Scaffold**: `npx create-expo-app -t expo-template-blank-typescript`; install nav/svg/zustand/sqlite/fonts deps; configure `app.json` (Android package id, portrait lock, name/splash). Verify `npx expo run:android` boots a blank screen.
1. **Theme + fonts + UI kit**: tokens, `useFonts`, `Card`/`Button`/`TextField`/`NumberField`/`EmptyState`/`SegmentedControl`/`Stepper`/icons. Verify on a temp screen: Archivo renders, colors/radius/spacing match §6/§8.
2. **DB layer**: `client.ts`, `migrations.ts` (§2), repository CRUD stubs. Verify: `PRAGMA user_version` reaches 1; manual insert/read round-trip (Expo CLI's SQLite DevTools inspector, `Shift+M`).
3. **Domain layer + Jest**: every formula in §10, unit-tested against the spec's exact numbers before any UI touches them.
4. **Stores + navigation shell**: `uiStore`/`domainStore` wired to repositories; tab navigator with placeholder screens; `TrainStackNavigator`; `ProfileScreen` section switch; `OverlayHost` mounted (sheets hidden). Verify: tab switching, Nutrition-tab deep link → Profile → back-to-Nutrition-tab, Train's Cardio deep link → back-to-Train.
5. **Dashboard (empty-state first)**: verify empty copy matches spec exactly on a fresh DB (no mesocycle/history/bodyweight).
6. **Train Home + Mesocycle Setup sheet + Templates + Template Builder sheet**: create mesocycle, create templates, assign per-day schedule; verify persistence across reload, and that a *new* mesocycle clears stale `mesocycle_day_programs` (§2 note).
7. **Checkin sheet + Active Workout + Add Exercise sheet + Rest Timer + Summary + `finishWorkout` wiring**: full log loop — Start Today's Workout → checkin → log strength + cardio sets (warmup ramp visible) → rest timer auto-starts/pauses/+30s/skips → Finish → Summary numbers correct → mesocycle week advanced.
8. **Progress tab** (Analytics + Volume) reading real history/derived volume; revisit Dashboard's Last-Workout/Recent-Progress/PR cards now that data exists.
9. **Profile sections**: Nutrition (Goals Editor sheet, donut, meal log), Body Weight (chart, add/delete, 2-row compare), Cardio (standalone log + high-fatigue banner), Notifications (computed static rows), Preferences (mostly static + live RIR-schedule row).
10. **Polish**: color/spacing/radius audit vs. §6/§8, Android hardware-back for sheets/timer, app icon/splash, Zustand selector audit (avoid re-render storms in `ActiveWorkoutScreen`'s per-set inputs), `eas.json` build profiles.
11. **Explicitly deferred** (documented, not built): local push scheduling, editable Preferences/settings, editable per-user MEV/MAV/MRV, history pagination beyond v1 `LIMIT`s.

---

## 12. Verification

**Running it**: `npx expo start` and open on an Android emulator (Android Studio AVD) or a physical device via Expo Go (current `expo-sqlite` works in Expo Go — no dev client strictly required for this feature set). For a build closer to release, `npx expo run:android` (builds and installs a real debug APK via Gradle) or later `eas build -p android`.

**Smoke-test checklist** (after phase 9, and after any schema change):
1. Fresh install → Dashboard shows every empty state ("No workouts logged yet", "Log first weigh-in →", "None yet" PR, empty Recent Progress prompt).
2. Train → Manage Programs → create a template with 2 strength exercises.
3. Train → Edit mesocycle → 4-week hypertrophy mesocycle, assign the template to today's weekday in week 1.
4. Train Home → "Start Today's Workout" → Checkin sliders → recommendation text matches the rule table → Accept.
5. Active workout: warmup ramp shown correctly; log sets on both exercises + a cardio exercise; rest timer default seconds correct (180/105), pause/resume/+30s/skip all work.
6. Finish Workout → Summary totals/est-1RM/next-session text correct per §10.
7. Dashboard: Last Workout card, Recent Progress sparkline, Training Streak (=1), Weekly Volume populated.
8. Progress → Analytics: history row correct; Progress → Volume: bars reflect only this week's logged sets, 0 for untouched muscles.
9. Profile → Nutrition → Body Weight: add 2 entries, verify 7-day avg + "vs 7 days ago" change, 2-row compare delta.
10. Profile → Nutrition: edit goals, log a meal, verify donut % = `kcal=protein*4+carbs*4+fat*9`.
11. Train → Cardio: log a `HIGH_FATIGUE_CARDIO` session, verify warning banner; back arrow returns to Train (not Profile menu).
12. Bottom-tab Nutrition shortcut → lands in Profile's Nutrition section from both Dashboard and Train as prior tab; back arrow returns to that origin tab correctly in both cases.
13. Force-close and relaunch: everything from steps 2–11 persists (confirms SQLite, not just in-memory store).

### Critical files
- `src/db/migrations.ts` — schema source of truth
- `src/domain/finishWorkout.ts` — core aggregation logic
- `src/store/domainStore.ts` / `src/store/uiStore.ts`
- `src/navigation/BottomTabNavigator.tsx` — cross-tab deep-link/return-tab logic
- `src/sheets/OverlayHost.tsx` — all 5 sheets + rest timer host
- `src/screens/Train/ActiveWorkoutScreen.tsx` — most complex screen (sets, warmup, reorder, cardio, rest timer trigger)
