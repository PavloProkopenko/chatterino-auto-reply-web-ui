# Phase R: Visual redesign ("chat-client native"), before Phase 5

## Context
The owner finds the site generic-looking ("AI-made"), the editors clunky, and small screens cramped. The current look is the stock Tailwind slate + green palette with system fonts. All CSS lives in one file, `src/ui/app.css` (279 lines, no `<style>` blocks, strict CSP). It has hardcoded hex/px values outside its tokens, a lot of 13/12/11px text, an empty top bar holding only a bell, and a sidebar that turns into a big wrapping block on phones.

Owner decisions (from questions):
- **Scope:** visual redesign; pages and flows stay the same.
- **Users:** mods and power users. Main device is desktop Chrome/Edge.
- **Direction:** chat-client native. Neutral near-black greys, one soft violet accent, chat-like previews.
- **Fonts:** bundled Inter + JetBrains Mono, self-hosted, Cyrillic.
- **Density:** comfortable.
- **Editors:** layout change only (two columns with a live preview, sticky footer). Fields and logic stay the same.
- **Rule list:** "chat-line" rows.
- **Shell:** page title and actions move into the top bar; a simple logo mark; in-page nav on Settings; bottom tab nav on mobile.
- **Copy and help text:** not a priority. ru.ts wording is not rewritten.
- **Order:** this redesign first, then Phase 5.

Per the repo rules, step 0 writes this as `docs/phase-redesign-plan.md`, and implementation waits for the owner's go-ahead.

## 1. Tokens and base (`src/ui/app.css`)
Rewrite `:root`. Every color, size and shadow in the file must come from a token. That means replacing the stray values: `#313b52`, `#64748b`, the banner hexes, `#b91c1c`, the `rgba(...)` values, `38px`, `56px`, `120px` and `2px`.

| Group | Tokens |
|---|---|
| Surfaces | `--bg #111113`, `--surface #18181b`, `--surface-2 #222226`, `--surface-3 #2a2a2f` (hover), `--border #2e2e33`, `--border-strong #3d3d44` |
| Text | `--text #ececef`, `--text-muted #9b9ba4` |
| Accent | `--accent #a394ff`, `--accent-hover #b7abff`, `--on-accent #111113`, `--accent-soft` (≈12% violet, for selected and over states) |
| Status | `--ok #4ade80` / `--ok-bg`, `--danger #f87171` / `--danger-bg` / `--danger-border`, `--warn #f5b94a` / `--warn-bg` / `--warn-border`, `--info-bg` / `--info-border` |
| Overlays | `--backdrop`, `--overlay` (the cmd and chat-line background), `--shadow-pop` |
| Type scale | `--fs-xs 12px`, `--fs-sm 14px`, `--fs-md 15px`, `--fs-lg 18px`, `--fs-xl 24px`. Help text goes from 13px to 14px. Nothing goes below 12px (the 11px id and bell count become 12px). |
| Radii | `--radius 10px`, `--radius-sm 6px`, `--radius-pill 999px` |
| Fonts | `--font: 'Inter Variable', system-ui, …`, `--mono: 'JetBrains Mono Variable', ui-monospace, …` |

Contrast targets on `--surface`, each to be checked with a quick script and recorded in the design doc:
- muted text ≥ 4.5:1 (about 6.4)
- accent ≥ 4.5:1 (about 7)
- text on the accent button ≥ 4.5:1

Other base changes:
- Inputs get an accent border on `:focus-visible`, in addition to the focus outline.
- On `(pointer: coarse)`, `.btn.small` and the chip remove button get 44px hit areas. Desktop keeps 32px.

The violet is deliberately not Twitch's `#9146FF`. No Twitch logo or name styling is used.

## 2. Fonts
- Add the devDeps `@fontsource-variable/inter` and `@fontsource-variable/jetbrains-mono` (OFL). This is a dependency addition the owner asked for via "bundle a font".
- Import only the `latin` and `cyrillic` subset CSS in `src/ui/main.ts`, next to `./app.css`. Vite then emits the woff2 files into `dist`, which `font-src 'self'` already allows (the CSP is unchanged).
- Check that `dist` references no external URL: the existing `tests/shared/csp.test.ts` and the e2e "no external requests" checks must stay green.

## 3. Shell
- **Logo:** a new `logo` entry in `src/ui/components/Icon.svelte`. It is a generic speech bubble with a return arrow, drawn with the existing stroke style. It goes next to "Auto Reply" in `Sidebar.svelte`, and is also added as an inline-SVG favicon file in `public/`.
- **Top bar** (`TopBar.svelte`):
  - The left side shows the page `<h1>` as a breadcrumb: «Правила», or «Правила › Новое правило».
  - The middle/right shows the page actions, then the bell.
  - The title comes from a new pure function `pageTitle(route)` in `src/ui/state/route.ts` (unit-tested). It reuses the existing `ru` strings.
  - Page actions: each list page registers a Svelte snippet in a new small `src/ui/state/page-actions.svelte.ts` (`$state` holding a snippet, cleared on unmount). The current `.page-head` blocks in `Rules`, `Timers`, `Redeems` and `Settings` lose their `<h1>` and actions. Exactly one `h1` stays per screen.
  - On editor pages the back link becomes the breadcrumb's first segment.
- **Mobile (≤760px):**
  - `.nav` becomes a fixed bottom tab bar: 4 tabs, icon plus label, 56px tall plus `env(safe-area-inset-bottom)`. `viewport-fit=cover` is added to the viewport meta.
  - The sidebar's file box moves into a "folder" icon button in the top bar. It opens a popover that reuses the notice-popover pattern and the same trusted-click-only close rule.
  - The SaveBar sits above the tab bar.
- **Settings in-page nav:** the cards get ids. Wide screens get a sticky list of section links in a left column (two-column page at ≥1100px); narrow screens get a horizontal scrolling chip row at the top. These are buttons that call `scrollIntoView` and focus the card heading, not `href="#…"` links, because the router uses the hash.
- **Widths:** a single `--page-max` (1120px) for list, editor and Settings pages, so the width no longer jumps between 760px and 1280px. Dialogs stay at 640px.

## 4. Lists: chat-line rows (Rules, Timers, Redeems share `.rule-row`)
Rows are re-laid out in the `.svelte` markup and CSS. These stay as they are, because tests select them:
- the `.rule-row` class
- the `data-act` attributes
- the checkbox, the drag grip and its keyboard ordering

Each row has three lines:
1. status dot (on/off), position number (mono), name
2. the conditions as mono tokens, from the existing summary in `src/ui/state/rule-text.ts`
3. the reply as a chat line: muted `channel:` prefix (the first channel), then the reply text on `--overlay`

Row actions:
- On `(hover: hover)` they are shown on row hover and on `:focus-within`, so they stay keyboard-reachable.
- On touch they are always visible.
- Off rules are dimmed but keep their contrast.
- The bulk bar and search toolbar are restyled only.

## 5. Editors (layout only)
- At ≥1100px, `RuleEditor` and `TimerEditor` become a grid: the form on the left, and a sticky right `<aside>` that embeds `RulePreview` with `embedded` (the prop already exists) and the same draft inputs the PreviewDialog gets now.
- Below 1100px the current «Проверка» button and dialog stay.
- The `.editor-foot` (Готово / Отмена) becomes sticky at the bottom of the scroll area.
- `RedeemEditor` stays single-column and only gets the sticky footer and the restyle.
- Condition blocks (`.cond`) get clearer grouping: an «И» divider between conditions, and the condition type shown as a token.
- No field, validation or logic changes.

## 6. Everything else gets the new tokens
The restyle also covers:
- Gate and welcome accordion, dialogs, banners and notice panel
- chips, switch, the TwitchCard device code, ProtectedUsers rows, SaveBar states
- `.preview-result` and `.preview-reply`, which become chat-line styled as well

## 7. Design doc
Add `docs/design.md`, the single source for the visual rules: tokens, type scale, contrast numbers, the chat-line pattern, and the no-hex-outside-`:root` rule. The skill's `design-system/` persist output is not used, because its generated palette is generic. Add one line to CLAUDE.md pointing at it, plus a status line for this phase.

## Files
- **Main:** `src/ui/app.css`, `src/ui/main.ts`, `src/ui/index.html`, `package.json`
- **Components:** `Icon.svelte`, `TopBar.svelte`, `Sidebar.svelte`, `SaveBar.svelte`, `RuleEditor.svelte`, `TimerEditor.svelte`, `RedeemEditor.svelte`
- **Pages:** `Rules.svelte`, `Timers.svelte`, `Redeems.svelte`, `Settings.svelte`, `*EditPage.svelte`
- **New:** `state/page-actions.svelte.ts`, `pageTitle` in `state/route.ts`, `docs/design.md`, `docs/phase-redesign-plan.md`

## Verification
1. **Tests first (TDD):** `pageTitle(route)` unit tests. A unit test that scans `app.css` and fails on any hex or `rgba(` outside `:root`.
2. **e2e:**
   - Update the class-based locators that move: `.file-box` and `.page`; the rest are role-based.
   - Add a 375px test: the bottom nav switches pages, and the folder popover shows the file path.
   - Add a test that the editor preview aside appears at 1280px and that the dialog is used at 900px.
   - Settings section nav moves focus.
3. **Commands:** `scripts/prepare.sh` must pass in full: lint, typecheck, unit tests, `sync-plugin:check`, build, e2e (including `a11y.spec.ts` and the CSP/no-external-request checks).
4. **Visual check:**
   - `pnpm preview`, demo mode, screenshots with Playwright at 1440 and 375 px of welcome, Rules, rule editor, Timers, Redeems and Settings. Review the screenshots against the ui-ux-pro-max pre-delivery checklist (contrast, focus, 44px touch, reduced motion, no horizontal scroll).
   - Give the screenshots to the owner.
5. **Marked UNVERIFIED:** real devices other than Playwright viewports, and Windows font rendering.

## Status (2026-12-01)
Built on branch `redesign`. `scripts/prepare.sh` passes: lint, typecheck, unit tests, vendor check, build, and all 121 e2e tests, including the new `tests/e2e/layout.spec.ts`.

Changes from the plan:
- The «Проверка» result now sits right under the message field in `RulePreview`, in both the side panel and the modal, so it stays in sight.
- On phones the tab bar is hidden on editor pages.
- Primary buttons have no color transition, so axe never samples a half-blended color.

UNVERIFIED:
- real phones and tablets (only Playwright at 375 px)
- Windows font rendering
- Firefox and Safari (the main flow is Chrome/Edge)
