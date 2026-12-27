<!-- docs/design-system.md -->

# 9takes — Design System

> **A living document.** Source of truth for brand, design tokens, and component conventions.
> Status: **In progress.** Started 2026-05-01.
>
> **Visual identity: Cold Light (locked 2026-11-05).** The brand spec is
> [`docs/brand/cold-light.md`](brand/cold-light.md): story, palette, type, imagery, logo and rules.
> This doc holds the implementation contract (tokens, scales, components). The retired Streetlamp
> Symposium sections were removed on 2026-11-30; git history has them.
>
> Sister docs (intentionally not source-of-truth — they're inputs to this doc):
>
> - `docs/brand/cold-light.md` — Cold Light brand spec (wins on anything visual-brand)
> - `docs/brand/brand-positioning.md` — brand strategy (voice, audience)
> - `docs/brand/brand-style-guide-v2.md` — voice & copy conventions
> - `docs/brand/messaging-hierarchy.md` — the locked words (wins on anything verbal)
>
> Older brand/visual docs (Solo Leveling, Warm Tech, Streetlamp Symposium, `BRAND-KIT.md`) were deleted on 2026-11-30. Do not revive them from git history as specs.

---

## 0. Why this document exists

9takes has been pulled in three different visual directions over the last 12 months — Solo Leveling (gaming/dark void), Noticia Text (scholarly serif), and Warm Tech (psychologist's office). The code quietly drifted into a fourth state — **teal-primary warm-stone-neutral with Rajdhani+Space Grotesk type** — that nobody fully wrote down. Brand docs and shipped UI no longer match.

This doc collapses all of that into one place:

- **What's actually shipping today** (the audit / current values)
- **What's locked vs. open** (decisions vs. drift)
- **Where to go next** (recommendations + checkboxes for DJ to ratify)

Once everything below is `✅ LOCKED`, the next edit to brand should happen here first, then trickle to code.

---

## 1. Audit (2026-05-01) — current state

Summary table (originally audited 2026-05-01, updated for Cold Light):

| Area                | What's in the code today                                                                                                                                                                       | Lock status          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Brand mood          | **Cold Light** — hidden until you answer; dark is the unknown, light is the reveal (`docs/brand/cold-light.md`). Streetlamp Symposium retired 2026-11-05.                                      | ✅ LOCKED 2026-11-05 |
| Brand voice         | Locked in `brand-positioning.md` + `brand-style-guide-v2.md`                                                                                                                                   | ✅ Locked            |
| Color palette       | Cold Light role tokens (`--bg`, `--surface*`, `--accent`, `--highlight`, `--action`, `--text*`, `--rule`). V5 amber/stone set retired 2026-11-05; its names were removed from code 2026-12-26. | ✅ LOCKED 2026-11-05 |
| Surface tokens      | Use `--bg`, `--surface`, `--surface-raised` and `--rule`. The old `--night-*` / `--stone-*` names were removed 2026-12-26.                                                                     | ✅ Resolved          |
| Light mode          | **Removed.** Dark only, no theme toggle (DJ, 2026-11-05). `:root.light` overrides and `ThemeToggle.svelte` are being deleted.                                                                  | ✅ LOCKED 2026-11-05 |
| Typography          | Anton (`--font-shout`) + Playfair Display italic (`--font-voice`) + Archivo (`--font-talk`), self-hosted. Inter + JetBrains Mono retired 2026-11-05.                                           | ✅ LOCKED 2026-11-05 |
| Spacing             | Tailwind `xs/sm/md/lg/xl/2xl/3xl` tokens exist; arbitrary values still common                                                                                                                  | 🟡 Partial           |
| Radius              | `sm 4px / md 10px / xl 16px / full` — Kole's recipe, **lint-enforced** (`pnpm lint:radius`) for Tailwind classes AND raw CSS declarations (backlog burned 527→0 2026-06-11)                    | ✅ LOCKED 2026-04-27 |
| Shadow              | Soft, neutral, Kole's recipe (`rgba(0,0,0, 0.25–0.4)`, 2× blur). Dark only. CSS-var driven.                                                                                                    | ✅ LOCKED 2026-04-27 |
| Motion              | Global reduced-motion guard shipped. Duration/easing scale and property-specific transition contract remain open.                                                                              | 🟡 Partial           |
| Glows               | Two tokens remain: `--glow-sm` and `--glow-md`, now indigo (`--accent`) instead of amber. Legacy color-named utilities and unused global effect mixins are retired.                            | ✅ LOCKED 2026-05-04 |
| Components          | Shared atoms: Button, SectionKicker, Callout (6 blog callouts render through it), CaseCard/CaseGrid/IndexHero (all 5 listing pages). Icon atom still open.                                     | 🟡 Improving         |
| Icons               | Lucide is installed and partially adopted; 27 custom icon components and many inline SVGs remain. Custom Enneagram marks are exempt.                                                           | 🟡 Migrating         |
| Imagery             | Statues only: grey Greek marble on black, one indigo tint ramp applied after. Logo = nine-mask mark in the statue tint. Philosopher scenes and photos retired for brand imagery 2026-11-05.    | ✅ LOCKED 2026-11-05 |
| `/styleguide` route | Shipped — §00–§12 (tokens, type, spacing, radius, shadow, components incl. Callout / CaseCard / CaseGrid / IndexHero as of 2026-06-11)                                                         | ✅ Shipped           |

**Verdict:** Strong token and brand foundation with a shipped styleguide, but partial component
canonicalization and too much styling spread across global SCSS, scoped Svelte styles, Tailwind, and
duplicated specimens. The Cold Light screen-by-screen rollout lives in
`docs/design/cold-light-rollout/README.md`.

---

## 2. Goals for the style kit

1. **Keep the system visible** — maintain `/styleguide` as an executable view of every locked token and base component.
2. **Make drift impossible** — token-only colors/radii/shadows; lint enforces (radius lint already exists).
3. **Make it feel like one product** — pick one brand mood and let every later decision flow from it.
4. **Keep it small** — smallest token set that expresses 9takes. Cut effect tokens, not add more.

---

## 3. Build order

Same order as the walkthrough template — brand mood **first**, because every later decision is anchored to it.

| #   | Section             | Status               | Notes                                                                          |
| --- | ------------------- | -------------------- | ------------------------------------------------------------------------------ |
| 4   | Brand foundations   | ✅ LOCKED 2026-11-05 | Cold Light (`docs/brand/cold-light.md`); Streetlamp Symposium retired          |
| 5   | Color               | ✅ LOCKED 2026-11-05 | Cold Light role tokens, dark only; V5 amber set retired                        |
| 6   | Typography          | ✅ LOCKED 2026-11-05 | Anton + Playfair Display italic + Archivo; Inter + JetBrains Mono retired      |
| 7   | Spacing             | 🟡 De-facto          | Token set exists; subset commitment open                                       |
| 8   | Radius              | ✅ Locked            | `sm/md/xl/full`, lint-enforced                                                 |
| 9   | Shadow              | ✅ Locked            | Kole's recipe, dark only                                                       |
| 10  | Motion              | ❌ Open              | No documented scale yet                                                        |
| 11  | Token wiring        | 🟡 Migrating         | Cold Light role tokens are the color source; V5 names remain only as aliases   |
| 12  | `/styleguide` route | ✅ Shipped           | §00–§12 live; new atoms added 2026-06-11                                       |
| 13  | Component refactor  | 🟡 Partial           | Modal/Button/Callout/CaseCard/CaseGrid/IndexHero done; Icon atom still missing |

---

## 4. Brand foundations

Voice is **locked** in `docs/brand/brand-positioning.md` and
`docs/brand/brand-style-guide-v2.md`. Words are locked in `docs/brand/messaging-hierarchy.md` (six
lines, including the core formula **Honesty + Curiosity = Clarity**, added 2026-11-05). The visual
mood is **Cold Light**, locked 2026-11-05; its full spec is `docs/brand/cold-light.md`.

### Locked

| Field                | Value                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Name**             | **9takes** (canonical). All-lowercase wordmark, no space.                                                                                                     |
| **One-line promise** | **See the emotions behind every take.**                                                                                                                       |
| **Mission**          | Help people decode social dynamics, personality-max EQ, and turn conflict into understanding using the Enneagram.                                             |
| **Audience**         | Young men seeking social/dating advantage; tactical-psychology readers ("The Game" lineage); people stuck in workplace/relationship dynamics they can't read. |
| **Voice (4 traits)** | Tactically Direct · Socially Savvy · Respectfully Provocative · Pattern-Recognition Focused                                                                   |
| **What we are NOT**  | ❌ Academic/theoretical · ❌ New-Age mystical · ❌ Generic SaaS minimalist · ❌ Corporate · ❌ Preachy                                                        |

### ✅ LOCKED 2026-11-05 — Cold Light

**Story: hidden until you answer.** The feed lets you watch; 9takes doesn't. Every question stays
dark until you answer it, then the other takes come into the light.

**Principles** (full text in `docs/brand/cold-light.md`):

- **Show that something's there.** Counts, types and blurred rows. Never what a take says before someone answers.
- **Dark is the unknown.** Pages stay mostly dark.
- **Light is the reveal.** Revealed takes come up in lavender and white.
- **Mint is the key.** The one control that turns the lights on: give your take. About one mint element in view at a time.

**Visual vocabulary:**

- Night background (`#01010D`), never pure black, never warm stone
- Grey Greek marble statues with one shared indigo tint ramp, lit from the upper left on black
- Anton uppercase for the loud take, Playfair Display italic for the quiet feeling under it
- Blurred rows and counts for takes you can't see yet
- 1px `--rule` hairlines as the elevation workhorse; shadows only for floating UI
- The nine-mask logo in the statue tint

**What we are visually NOT** (adds to the list below): amber, orange or warm light; light mode;
hacker clichés (code rain, glitch text, skulls); cruelty.

**Single-mode brand.** Cold Light has no dossier variant. `/personality-analysis/*` uses the same
tokens; any dossier-style layout it keeps is a layout choice, not a second palette.

**Also visually NOT** (carried over from earlier identities):

- ❌ Generic SaaS template (Notion/Linear/Stripe wholesale aesthetic)
- ❌ Wellness-app softness (Headspace, Calm)
- ❌ Solo Leveling wholesale (gaming UI, particle effects, XP bars on the homepage)
- ❌ Mystical / Illuminati cosplay (no eye-in-pyramid, no sacred geometry, no Tarot)
- ❌ MBTI / 16personalities cartoon-coded UI
- ❌ Red-pill / "The Game" bro aesthetic
- ❌ Corporate-cold SaaS (Salesforce, Hubspot)

---

## 5. Color

### ✅ LOCKED 2026-11-05 — Cold Light token contract

Dark only. One set of values, no `:root.light` overrides. Plain names are for people; role names are
for code. Full rationale and the contrast table live in `docs/brand/cold-light.md`.

| Plain name     | Token              | Value                      | Use                                                                              |
| -------------- | ------------------ | -------------------------- | -------------------------------------------------------------------------------- |
| Night          | `--bg`             | `#01010D`                  | Every page background. Never pure `#000`.                                        |
| Surface        | `--surface`        | `#0C0B22`                  | Cards and panels                                                                 |
| Surface raised | `--surface-raised` | `#131133`                  | Text boxes, hover, raised rows                                                   |
| Indigo         | `--accent`         | `#6331FB`                  | Statue tint, glows, fills, selected states. **Never text, never focus** (3.3:1). |
| Indigo deep    | `--accent-deep`    | `#24127A`                  | Deep fills, pressed states                                                       |
| Lavender       | `--highlight`      | `#CFC2FF`                  | Italic inner-voice lines, links (always underlined), focus outlines              |
| Mint           | `--action`         | `#88F9C0`                  | Give your take; your take is in. About one in view at a time.                    |
| Dark on mint   | `--text-on-action` | `#01010D`                  | Label on mint buttons (16.2:1)                                                   |
| Text           | `--text`           | `#F4F2FF`                  | Headlines and anything that must read                                            |
| Muted          | `--text-muted`     | `#BDB8DA`                  | Body text                                                                        |
| Faint          | `--text-faint`     | `#8D88AE`                  | Counts, dates, labels                                                            |
| Rule           | `--rule`           | `rgba(207, 194, 255, .14)` | Hairline borders and dividers                                                    |

**Color priority:** mint is action, lavender is links and focus, indigo is fills and glows, Enneagram
type color is data only, and the text ramp carries everything else. Text on indigo uses `--text`
(5.7:1).

**Supporting shades:** `--bg-alt`, `--rule-solid`, `--highlight-deep`, `--highlight-light`,
`--accent-wash`, `--accent-glow`, `--text-soft`, `--fill-disabled`, `--data-accent` and `--data-wash`
cover what the main set doesn't, plus `--accent-rgb` / `--accent-deep-rgb` for radial gradients. See
them live at `/styleguide`. `pnpm lint:colors` fails on a retired name and on any `var(--name)` that
nothing defines.

**Tailwind:** `primary-*` is the lavender-to-indigo ramp (300 = `--highlight`, 600 = `--accent`,
900 = `--accent-deep`), `neutral-*` is the Night/text ramp (950 = `--bg`, 900 = `--surface`,
800 = `--surface-raised`, 300 = `--text-muted`, 50 = `--text`), and `bg-action` / `text-action-ink`
is the mint button. Raw Tailwind color classes such as `bg-gray-800` are banned by ESLint.

**Open items:** the Enneagram type colors for Types 3 and 7 (`#F59E0B`, `#FBBF24`) are amber
hexes. They are data colors, not brand accents, but they sit close to the "never amber" rule and
need a decision during the screen-by-screen work. (`--warning` is now `#EAB308` and the portrait
well is indigo `#171338`.)

### Enneagram type colors — data only

| Type | Hex       | Type | Hex       | Type | Hex       |
| ---- | --------- | ---- | --------- | ---- | --------- |
| 1    | `#6366F1` | 4    | `#A855F7` | 7    | `#FBBF24` |
| 2    | `#F472B6` | 5    | `#0EA5E9` | 8    | `#DC2626` |
| 3    | `#F59E0B` | 6    | `#22C55E` | 9    | `#34D399` |

#### Personality portrait media color — ✅ LOCKED 2026-08-02

Legacy personality portraits keep their recognizable violet mark, but violet is contained inside
the image rather than promoted into interface chrome. The source files under `static/types/` remain
unchanged; owned portrait callers opt into a theme-aware presentation treatment.

| Role            | Token                           | Value                                            |
| --------------- | ------------------------------- | ------------------------------------------------ |
| Portrait well   | `--personality-portrait-well`   | `#171338`                                        |
| Portrait filter | `--personality-portrait-filter` | `contrast(1.06) brightness(0.94) saturate(0.82)` |

Color priority on personality-analysis surfaces:

1. Mint is action; lavender is links and focus; indigo is fills and glows.
2. Enneagram type color is data only.
3. Legacy portrait violet stays inside treated portrait imagery. Purple remains valid only when it
   is explicitly labeled Type 4 or heart-triad data.
4. `--surface`, `--rule` and the `--text*` ramp carry frames, dividers, corners, and passive annotations.
5. `--data-accent` (violet) is reserved for statistical/data moments.

Use the semantic `.personality-portrait-well` and `.personality-portrait-image` opt-ins. Do not
target portrait URLs globally, recolor source assets, reset the filter on hover, or reuse violet for
buttons and decorative UI. The calibration fixture lives in `/styleguide` §13; publishing guidance
lives in `docs/design/personality-portrait-authoring.md`. Run
`pnpm portrait:check -- <type> <Person-Name>` to validate a generated pair and open its exact-asset
review fixture.

#### Semantic palette

| Role    | Token       | Hex       |
| ------- | ----------- | --------- |
| Success | `--success` | `#10B981` |
| Warning | `--warning` | `#EAB308` |
| Error   | `--error`   | `#EF4444` |

### Glow tokens — ✅ LOCKED 2026-05-04 (Phase 2 cleanup)

Cut from six to two:

- **Keep:** `--glow-sm` (10px @ low alpha), `--glow-md` (20px @ low alpha), indigo under Cold Light — for hover/focus on interactive elements only
- **Retired:** `--glow-lg`, `--glow-secondary`, `--glow-accent`, `--glow-subtle`, the color-named
  glow mixin aliases, and Tailwind `glow-teal` / `glow-rose` utilities

### Critical rule (locked)

> **No raw Tailwind grayscale or color-name classes in `src/`.** Use the Cold Light tokens (`var(--text)`, `bg-[var(--surface)]`, `border-[var(--rule)]`) or the token-backed Tailwind ramps (`primary-*`, `neutral-*`, `action`). ESLint enforces this in static `class` attributes.

---

## 6. Typography

### ✅ LOCKED 2026-11-05 — Anton + Playfair Display italic + Archivo

The loud take and the quiet feeling underneath. Confirmed by DJ on 2026-11-05. All three are
self-hosted so headlines don't jump while loading on phones. **No fourth typeface.**

| Family                      | Token          | Use                                                                                                      |
| --------------------------- | -------------- | -------------------------------------------------------------------------------------------------------- |
| **Anton**                   | `--font-shout` | The take. Uppercase headlines and section titles, 40px and up. Never a full sentence.                    |
| **Playfair Display italic** | `--font-voice` | The feeling. Second line of a headline, inner-voice lines, emotion questions. Lavender.                  |
| **Archivo**                 | `--font-talk`  | Everything people read and type: takes, buttons, body, forms, labels. 16–20px body, regular to semibold. |

Rules:

- Pair the loud line with the quiet one in big headlines.
- Headings below 40px use Archivo semibold.
- JetBrains Mono is retired with Inter. Small uppercase labels and kickers use Archivo with
  letter-spacing in `--text-faint`.
- Body text is `--text-muted`; headlines and short must-read text are `--text`; italic voice lines
  are `--highlight`. Links are `--highlight`, always underlined.
- Noticia Text in `static/fonts/` still feeds the question social-card renderer. Share cards move to
  Cold Light (and must never show what a take says) during the rollout.

---

## 7. Spacing scale

### Decisions to make

- [ ] **Commit to a 7-token subset.** Tailwind config already exposes `xs/sm/md/lg/xl/2xl/3xl` (4/8/12/16/24/32/48px). Stop using arbitrary `p-5`, `gap-7`, `[20px]`. Add an ESLint rule.

  Recommendation: keep the existing 7. For 9takes (information-dense Q&A, blog reading, admin dashboards), bias **smaller** when in doubt — readers want density not airiness.

| Token | Value | Use                                    |
| ----- | ----- | -------------------------------------- |
| `xs`  | 4px   | Hairlines, icon padding                |
| `sm`  | 8px   | Tight gaps between paired elements     |
| `md`  | 12px  | Default small gap                      |
| `lg`  | 16px  | Default card padding, default body gap |
| `xl`  | 24px  | Section gaps inside a card             |
| `2xl` | 32px  | Section gaps on a page                 |
| `3xl` | 48px  | Major section breaks, hero padding     |

---

## 8. Radius scale

### ✅ LOCKED 2026-04-27

```
rounded-sm    4px   tiny inline (badges, dot indicators)
rounded-md    10px  buttons, inputs, chips, popovers
rounded-xl    16px  cards, modals, banners
rounded-full        pills, avatars, spinners
```

**Banned**: `rounded-lg`, `rounded-2xl`, `rounded-3xl`, `rounded-[Npx]`. Enforced by `pnpm lint:radius` (`scripts/lint-radius.js`).

Source of truth: `tailwind.config.ts:117–126`.

Philosophy: **stamped-and-soft.** 10px on small components is firm enough to feel intentional, not pillowy. 16px on cards keeps containers warm without going playful. `rounded-full` is reserved for things that are universally pills (avatars, status dots, spinners) — primary CTAs are `rounded-md`.

---

## 9. Shadow system

### ✅ LOCKED 2026-04-27

**Default:** shadows are mostly off. **Borders do the work** for static UI. Shadows reserved for: hover state on interactive cards, floating UI (modals/popovers/dropdowns), focus rings.

```
--shadow-sm   0 2px 8px   rgba(0,0,0,0.25)
--shadow-md   0 6px 16px  rgba(0,0,0,0.30)
--shadow-lg   0 12px 32px rgba(0,0,0,0.35)
--shadow-xl   0 24px 48px rgba(0,0,0,0.40)
```

Tailwind utilities `shadow-{sm,md,lg,xl}` reference `var(--shadow-*)`.

**Surface lightening** (`--bg` → `--surface` → `--surface-raised`) plus the `--rule` hairline is the primary elevation signal; shadows are barely visible against Night `#01010D`.

Source of truth: `src/scss/index.scss` (`--shadow-*`); `tailwind.config.ts` (utility binding).

---

## 10. Motion

### Decisions to make

- [ ] **Lock duration tokens.** Currently `--transition-base: all 0.2s ease`, `--transition-glow: all 0.3s ease`, `--animation-speed: 0.3s`. No documented scale, no easing tokens. Recommend:

  ```
  motion-instant  0ms     theme switch, focus rings
  motion-fast     100ms   hovers, color shifts
  motion-base     180ms   most state changes, dropdowns
  motion-slow     280ms   modals, sheets
  ```

- [ ] **Lock easing tokens.**

  ```
  ease-out-soft     cubic-bezier(0.22, 1, 0.36, 1)    default
  ease-in-out-soft  cubic-bezier(0.4, 0, 0.2, 1)      symmetric (modal open + close)
  ```

  Skip spring easing (wrong for 9takes voice).

- [x] **Reduced-motion guard shipped.** `src/scss/index.scss` applies the global reduced-motion
      fallback. New signature motion should still be opt-in under
      `prefers-reduced-motion: no-preference`.

- [ ] **What NOT to animate** — page transitions, list-render fade-ins, theme switches (hard-cut to avoid flicker), parallax of any kind.

---

## 11. Token wiring

### Single source of truth

Today, three sources drift:

1. `tailwind.config.ts` (colors, radii, shadows, spacing, fontFamily, typography plugin)
2. `src/scss/index.scss` (CSS variables — Cold Light roles, legacy V5 aliases, semantic status, glows, motion)
3. Inline class attributes (ad-hoc `rounded-[Npx]`, `shadow-[0_0_20px_...]`, `bg-[#1a1a2e]`)

**Direction (proposed):** define brand colors and surface tokens **in `src/scss/index.scss`** as CSS variables, reference them in `tailwind.config.ts` via `var(--token)` or by using literal hex (whichever is cleanest per token). Ban arbitrary classes in lint.

### Files involved

- `tailwind.config.ts` — Tailwind extension (the public utility surface)
- `src/scss/index.scss` — CSS variables and base styles (dark only)
- `src/scss/components.scss` — line-budgeted legacy component migration layer; do not add new
  component semantics here

---

## 12. The `/styleguide` route

### ✅ Live system test bench

`/styleguide` renders the palette (migrating from V5 names to Cold Light roles), semantic colors, type colors, typography,
spacing, radius, shadows, motion, components, brand vocabulary, and the contained-violet portrait
contract. Its pre-V5 section is an archive notice rather than a second swatch menu. §13 is the
permanent portrait calibration and exact-asset publishing fixture that supersedes temporary decision
previews.

**Build rule:** if a reusable token or component is not represented on `/styleguide`, it does not
belong in the production system.

---

## 13. Open questions parking lot

Things deferred — capture here so they're not lost.

- [ ] **Finish icon convergence.** `@lucide/svelte` is installed and partially adopted. Replace
      ordinary hand-rolled controls one route at a time and lock a shared size/stroke contract. Custom
      Enneagram-type symbols stay as a different category.
- [x] **Logo system.** Decided 2026-11-05: the nine-mask mark recolored with the statue tint
      (option A). Master: `docs/design/homepage-whispering-statues/logo-nine-mask-statue-tint.png`.
      Aero and the color variants (`aria/fresco/nimbus/oceanic/polar/dark-rubix/rock-rubix`) are legacy.
- [x] **Photography direction.** Decided 2026-11-05: statues only, grey stone with one shared indigo
      tint ramp. No photos of people, places or phones. See `docs/brand/cold-light.md`.
- [x] **Brand-flavored dark mode personality.** Decided 2026-11-05: Night `#01010D` with a trace of
      blue replaces warm stone. Dark only.
- [x] **Loading + empty + error adoption.** `<EmptyState>` and `<ErrorState>` share the canonical
      `StatusState` shell and are used by production content/related-post flows. Skeleton and Spinner each
      have one contract; remaining route-local loaders should migrate as their owners are touched.
- [ ] **Save → badge-dot pattern.** Per Kole audit, save/like/bookmark actions don't show feedback in the nav.
- [ ] **Component canonicalization.** Button, Modal, SectionKicker, Callout, Field/Input/Textarea/Select,
      EmptyState, ErrorState, StatusState, Skeleton, and Spinner are canonical. Remaining gaps are the Icon
      contract, one MobileNav, one Rubix, shared admin primitives, and migration off the global component
      stylesheet.
- [ ] **Chart de-decoration.** EnneagramBarChart (rounded tops, gradient fills), LineChart (SVG glow filter, gradient area fills), StatCard (drop-shadow on icons) all violate Kole's "data first, decoration second."

---

## 14. Change log

| Date       | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-04-27 | Radius scale locked + lint-enforced (`pnpm lint:radius`); shadows softened to Kole's recipe; modals consolidated.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-05-01 | Document created. Audit + gap-analysis complete. Brand mood, typography, spacing, motion sections opened for ratification.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-05-04 | §4 Brand mood locked (Streetlamp Symposium). §5 Color locked (V5 token set). §6 Typography locked (Inter + JetBrains Mono). Glow tokens locked (cut to 2). Rollout plan created at `docs/design/2026-05-04-rollout-plan.md`. Lock candidate prototype: `/design-preview/v5`.                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-06-11 | **Phase 7 complete — legacy bridge aliases deleted** from `src/scss/index.scss` (both themes): `--bg-*`, `--primary*`, `--accent*`, `--accent-rgb`, `--color-theme-purple*`, `--text-primary/-secondary/-tertiary/-muted`. ~275 consumer `var()` usages across 50 files migrated to V5 names; internal derived tokens re-pointed. Same day: **radius backlog burned 527→0** and `lint:radius` now hard-enforces raw CSS declarations (ratchet at 0); **`<Callout>` base shipped** (6 blog callouts render through it; CorpusStatCallout moved to `tone="data"` teal; furniture emoji → SVG masks); **Callout/CaseCard/CaseGrid/IndexHero added to `/styleguide` §11**. Audit trail: `docs/design/2026-06-09-design-audit.md`. |
| 2026-06-09 | **§6 color rules re-ratified** (design audit `docs/design/2026-06-09-design-audit.md`): h1 = `--text` (amber-h1-once-per-page rule retired — the amber brand moment is the mono kicker); article body = `--text` everywhere (`--text-muted` reserved for captions/metadata/secondary voice). §5 ink table fixed to match. Code swept: community/how-to-guides/enneagram-corner bodies `--text-muted` → `--text`; pop-culture legacy `--neutral-700` body → `--text`. Also: `--prose-measure: 75ch` reading-measure token added (§7 adjacent); blog bodies lifted to true 18px.                                                                                                                                                |
| 2026-05-05 | **Migration complete (Phases 1–7).** All page categories, asset generators, admin surface, and 47 components migrated to V5 tokens + Svelte 5 runes. Bridge demolition: legacy SCSS tokens redirected as one-line aliases to V5; V5 is now single source of truth for color values. `body` styles use V5 directly. `/design-preview/v2\|v3\|v4` deleted. `@fontsource/rajdhani` + `@fontsource/space-grotesk` removed. **0 legacy core token refs in `src/` code.** Tracker: `docs/design/migration-progress.md`.                                                                                                                                                                                                             |
| 2026-06-11 | **Phase 8 — `--neutral-*` ramp deleted** from `src/scss/index.scss` (both themes), plus zero-consumer `--neutral-light/-border/-text/-divider`. All 20 `var(--neutral-N)` consumers migrated by role per §6: body prose/headings/primary control text → `--text`; metadata/secondary voice → `--text-muted`; panel bg → `--bg`; borders → `--rule-solid`. Tailwind `neutral` classes are independent hex literals — unaffected. Same day: stale `.noticia-text-regular` utility renamed `.font-body`.                                                                                                                                                                                                                         |
| 2026-08-02 | **Contained-violet personality portrait contract locked and Phase 9 alias cleanup completed.** Added theme-aware portrait well/filter tokens, semantic opt-in classes, and `/styleguide` §13 with all nine Enneagram type colors. Removed the standalone rose, gray-name, zero-consumer generic component aliases, and unused color-named glow mixins; migrated the remaining callers to V5 roles; converted the live legacy swatches to an archive notice; and retired the superseded Anna decision preview. Source portrait assets remain unchanged.                                                                                                                                                                        |
| 2026-11-05 | **Cold Light locked; Streetlamp Symposium retired.** DJ approved the new identity: dark only (light mode and theme toggle removed), Night/Indigo/Lavender/Mint role tokens, Anton + Playfair Display italic + Archivo replacing Inter + JetBrains Mono, statues only with one indigo tint ramp, nine-mask logo recolored in the statue tint. Radius scale unchanged. Brand spec: `docs/brand/cold-light.md`. §1, §3, §4, §5, §6 and §13 updated; Streetlamp sections kept as history and marked retired.                                                                                                                                                                                                                      |
| 2026-11-30 | Removed the retired Streetlamp Symposium sections (§4 brand block, §5 V5 palette, §6 Inter/JetBrains type scale and color rules) and the light-mode shadow column. Updated portrait, warning and shadow values to match `src/scss/index.scss`. Git history keeps the old text.                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-08-03 | **Phase 9 independent and clean-room hardening completed.** Repaired 18 residual calls to deleted bridge aliases, removed dormant Tailwind rose/purple/obsolete brand ramps, harmonized three published article skins plus print/email output, removed old violet from SVG presentation attributes and shared fallbacks, and added `lint:colors` as a regression guard. Type 4 purple and contained portrait violet remain intentional data/media roles. The form/status/loading primitive families and executable styleguide coverage also shipped; Wave 3 began retiring the line-budgeted global component migration layer.                                                                                                |
