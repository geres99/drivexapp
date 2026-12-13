@AGENTS.md

# driverapp — home screen for a car owner

Recruitment task for AutoFixer (Fullstack Software Engineer, AI-native). Time budget: ~2 hours.
"Less, but polished" beats "more, but raw".

## What we are building

Only the **home screen** of an app for a driver (car owner) plus a **drawer**, and a small **cart**.
It is not a browsable shop. Expo + TypeScript, no backend, no login, local sample data. Must run in the
iOS/Android emulator via `npx expo start`.

- **Home screen**: what the driver sees when they open the app. It must have real logic: state derived
  from data, lists generated from data, an interaction that changes the screen.
- **Drawer**: opens from a button. It contains random text (different on every open), an image and a
  chart element. Animation must feel good (spring open, close by gesture, staggered content).
  Haptics on open, close and wherever they add to the feel.

Reviewers grade: taste and detail (typography, spacing, colour, hierarchy), motion and haptics,
whether the home screen makes sense for a driver, code quality (structure, types, data separate from
view), the AI workflow, and communication (README, recording).

## Product decisions

- The home screen answers "is my car OK, and what do I do next?". The hero card shows one health state,
  the single most urgent thing and a 0–100 score, plus the odometer.
- The driver can nudge the odometer (stepper) and mark services as done. Both re-plan everything live:
  statuses, colours, ordering, score, suggested parts.
- Parts appear **only as matches for this exact car** (make, model, year range, engine code). Parts for
  services that are coming up are recommended first. There is never an unfiltered catalogue.
- The main button **"Dobierz części"** opens the drawer: a part finder modelled on pl.autofixer.com's
  flow (make → model → engine → category → parts).
  - Step 1 shows the car as already chosen (we know it), the "Zużycie podzespołów" chart (tap a bar to
    jump to that category) and a random "Porada mechanika".
  - Step 2 is category tiles with images. Step 3 lists the fitting parts, with add to cart and a quantity
    stepper.
  - The task's required drawer contents live inside this flow, so keep them when changing it: random
    text (the tip, new on every open), an image (car cross-section, category images) and a chart
    (wear bars).
- **Cart**: in-memory for the session (`CartProvider`, logic in `domain/cart.ts`). It is reachable from
  the cart icon in the home header, the drawer's sticky cart bar and "add" on the home part cards.
  Checkout is a clearly labelled demo (nothing is sent or paid).
- Part and category images in `assets/images/parts/` are mocks taken from pl.autofixer.com (a few
  category icons and the car cross-section), mapped in `src/data/images.ts`. Don't scrape more.
- All UI copy is Polish. Counts and durations go through `src/domain/pluralize.ts` and are never
  concatenated by hand.
- "Today" is fixed in `src/data/clock.ts` (`DEMO_TODAY`), so the demo looks the same on every run.
- **Selling replacement parts is AutoFixer's business, so worn parts are shown loudly, in red.**
  `domain/replacement.ts` turns urgency into an attention level (`due`/`overdue` → `danger`,
  `soon` → `warning`). Any `danger` service turns the hero red ("Pilna wymiana części") and gets a
  `ReplacementAlerts` card under the hero: the risk of driving on (`data/replacement.ts`,
  `serviceRisks`), the estimated repair cost against the kit price, a kit that fits the car
  (`serviceKits`) and a red "Dodaj zestaw do koszyka" button. The same red appears in the FAB badge,
  service rows, the drawer's step 1 banner, category tiles and part rows. Replacement parts show how
  much cheaper they are than the original (`oemPricePln`, `oemDiscount`). Risk costs and OEM prices
  are mock estimates, which is why the UI labels them "szac.".

## Architecture

```
src/app/            routes only (Expo Router), thin wrappers
src/features/home/  home screen, its components, useGarage (state + derived data)
src/features/parts-drawer/  part finder drawer: steps (car, categories, parts), wear chart, cart bar
src/features/cart/  CartProvider/useCart, cart screen (modal route src/app/cart.tsx), header cart button
src/components/     generic UI: AppText, Icon, PressableScale, QuantityStepper, BottomSheet
                    (drag on the header only, so the body can scroll; useBottomSheet().dismiss())
src/domain/         pure business logic + tests (no React, no RN, no Expo imports)
src/data/           sample data (typed TS modules)
src/theme/          colors, spacing, radius, typography, motion: design tokens
src/lib/haptics.ts  semantic haptics (tap, select, open, close, threshold, success, warning)
```

Rules:

- **`src/domain` is pure TypeScript.** Time comes in as a parameter (never `new Date()` inside) and
  randomness is injected. Imports inside the domain use explicit `.ts` extensions, because tests run on
  Node's native type stripping. Use only erasable syntax: no `enum`, no `namespace`, no parameter
  properties. Use union types.
- New business logic goes into `src/domain` together with tests. Components only render and wire up
  events.
- **No raw colours outside `src/theme/`.** Use tokens from `@/theme`. The stop hook greps `src/` for hex
  values.

## Theme (`src/theme`)

The main theme is the AutoFixer brand, light variant **"D · Biel"**, chosen by the user. It is built from
pl.autofixer.com: navy `#1B2431` (their theme-color and header), CTA orange `#EA580C`, and the
`#F1F5F9` background of their category cards. The theme is split into:

- `colors.ts`: **main** palette and semantic tokens (`colors`, `statusColors`, `heroHealthColors`).
- `notMain.ts`: a separate section for hex values outside the main theme.
- `spacing.ts` (`space`, `radius`), `typography.ts` (`typography`, `fonts`) + `fontAssets.ts`, `motion.ts` (`springs`,
  `timings`, `stagger`).

Rules:

- **Most colours must come from the main theme.** Reach for a semantic token in `colors.ts` first
  (`text`, `surface`, `accent`, `statusColors.*`…). If one is missing, add a semantic token there,
  mapped onto the existing palette.
- **A hex outside the main theme goes into `notMain.ts`, and only as a last resort.** It is for things the
  brand does not own (e.g. the EU blue of a licence plate). Never put such a hex inline in a component.
  Every `notMain` entry needs a comment saying where it is used and why no main token fits. Prefer
  removing `notMain` entries over adding them.
- White on brand orange is only 3.56:1. Labels on an `accent` fill must use `typography.cta` (large and
  bold) or be icons. Smaller labels go on `primary` (navy). For orange text or links use `accentText`,
  never `accent`.
- Brand character: small radii on buttons (`radius.sm`, 6 px), 16 px on cards (`radius.lg`), and
  uppercase tracked `overline` labels (black weight).
- Font: **Montserrat** (`@expo-google-fonts/montserrat`, weights 400/500/600/700/900). It is loaded with
  `useFonts` in `src/app/_layout.tsx` while the splash screen is held, and works in Expo Go. Each weight is
  a separate family (`fonts.regular` … `fonts.black`, files in `theme/fontAssets.ts`), so pick a weight
  with `fontFamily` and **never set `fontWeight`**. Android would ignore it or fake bold. Text should go
  through `AppText` and a `typography` variant. To use a new weight, add it to both `fonts` and
  `fontAssets`.
- `src/theme/colors.test.ts` (`npm run test:theme`) asserts WCAG AA for every text/background pair
  in use. When you add a colour pair, add it to that test. Fix the colour, not the threshold.
- Animations: Reanimated 4 with `sv.get()` / `sv.set()` (React Compiler is on). Use springs from
  `theme/motion.ts`. Movement must barely overshoot: for layout animations always go through
  `springLayout(Builder, name)`, never a bare `.springify()` or `.damping(x)`. A partial config merges
  with Reanimated's defaults (mass 4, stiffness 900) and bounced ~56 %. `motion.test.ts` caps the
  overshoot of every spring. Gestures use the Gesture Handler 3 hook API (`usePanGesture` + `GestureDetector`,
  callbacks `onUpdate` / `onDeactivate`, `'worklet'` directive). Call JS from worklets with
  `scheduleOnRN` from `react-native-worklets`.
- Haptics only through `haptics.*` from `@/lib/haptics`, and pick the kind by meaning, not by strength.

## Tests and verification

- `npm run test:domain` runs `node --test` on `src/domain/**/*.test.ts`, and `npm run test:theme` checks
  theme contrast. No test framework is installed.
- **Never change a test just to make it pass without the user's consent.** If a test seems wrong, say
  so and ask.
- A Stop hook (`.claude/hooks/verify.sh`) runs `tsc --noEmit`, `expo lint`, the domain tests, the theme
  contrast tests and the hex check. It blocks finishing until they pass. On a second consecutive block it lets you stop so you can
  ask the user.
- Check UI changes on the running emulator through **mobile-mcp** (`.mcp.json`): take a screenshot, tap,
  swipe the drawer closed. The fallback without mobile-mcp is `xcrun simctl io booted screenshot <file>`
  (screenshots only).
- The user usually keeps Metro running on port 8081. Don't kill it; open the app with
  `xcrun simctl openurl booted exp://127.0.0.1:8081`.
- E2E tests are out of scope (listed in the README as a next step).
- Don't install anything globally. Add project dependencies with `npx expo install`.
