# Design rules (visual)

The single source for how the site looks. Decided with the owner in the redesign phase (`docs/phase-redesign-plan.md`).

## Direction: "chat-client native"
The site should feel like part of a chat client (Leafyrino/Chatterino), not like a generic dashboard. That means:
- neutral near-black greys
- one soft violet accent
- replies shown the way chat shows them

The audience is mods and power users on desktop Chrome/Edge. Density is comfortable. The theme is dark only.

The violet `#a394ff` is deliberately not Twitch's brand violet. No Twitch logo or name styling is used anywhere.

## Tokens (`src/ui/app.css`, `:root`)
Every color, font size and shadow is a token. Rules below `:root` use only `var(--…)`. `tests/ui/css-tokens.test.ts` fails on:
- any hex or `rgb()/rgba()/hsl()` value outside `:root`
- any px font size outside `:root`
- any font size below 12px

| Group | Tokens |
|---|---|
| Surfaces (darkest first) | `--bg-sunk #0c0c0e` (sidebar, inputs, gate), `--bg #111113` (canvas), `--surface #18181b` (cards), `--surface-2 #222226`, `--surface-3 #2a2a2f` (hover) |
| Lines | `--border #2e2e33`, `--border-strong #3d3d44`, `--border-hover #55555e` |
| Text | `--text #ececef`, `--text-muted #9b9ba4` |
| Accent | `--accent #a394ff`, `--accent-hover`, `--on-accent`, `--accent-soft` (selected, current nav), `--accent-line` (chat-line edge, open accordion), `--focus` |
| Status | `--ok`, `--danger`, `--warn`, each with `-bg` and `-border`; `--danger-solid` / `--on-danger` (bell badge); `--info-bg` / `--info-border` |
| Type | `--fs-xs 12`, `--fs-sm 14` (help, meta), `--fs-md 15` (body), `--fs-lg 18` (top-bar title, card titles), `--fs-xl 24`, `--fs-display 28` (device code) |
| Spacing | `--s1 4` … `--s7 48` |
| Radii | `--radius 10`, `--radius-sm 6`, `--radius-pill` |
| Sizes | `--control 40`, `--control-sm 32`, `--hit 44` (touch), `--page-max 1120`, `--sidebar-w 240`, `--tabbar-h 60` |

## Contrast (WCAG 2.1, computed)

| Pair | Ratio |
|---|---|
| text on surface | 15.0 |
| muted on surface / surface-2 / surface-3 / bg-sunk | 6.4 / 5.8 / 5.2 / 7.1 |
| accent on surface / bg | 7.0 / 7.4 |
| on-accent on accent (primary button) | 7.4 |
| danger on surface / danger-bg | 6.4 / 6.2 |
| warn on surface / warn-bg | 10.1 / 9.0 |
| ok on surface | 10.2 |
| on-danger on danger-solid (bell badge) | 5.0 |

## Fonts
- **UI:** Inter Variable.
- **Mono:** JetBrains Mono Variable, used for ids, positions, logins, paths, chips, `{placeholders}` and commands.
- Both come from Fontsource devDependencies. `src/ui/fonts.css` declares only the latin and cyrillic subsets, about 120 KB of woff2 in total. They are served from the site under the existing `font-src 'self'`.
- Fallbacks are the system stacks.

## Patterns
- **Top bar:** the page `h1` on the left. On editor pages a back crumb comes first: «Правила / Создание». The page's own actions sit in the middle (a page registers them with `usePageActions` from `state/page-actions.svelte.ts`), then the bell. There is exactly one `h1` per screen.
- **Chat line** (`ChatLine.svelte`, `.chat-line`): a reply is shown as `name: text` on a darker well with a violet left edge. `{user}` and `{time}` are marked with `.ph`. The rule/timer preview result (`.preview-reply`) uses the same look.
- **List rows** (`.rule-row`):
  - Each row has: title (plus an "off" tag), conditions as `.tok` tokens joined by «и», the chat line, then meta and warnings.
  - With a mouse, the row tools (up, down, edit, delete) show on hover or keyboard focus. The on/off switch and start/stop always show. On touch, everything shows.
- **Editors:**
  - At ≥1100px, rule and timer editors show the check (`RulePreview`) in a sticky side panel. Below that width, they keep the «Проверка» button and modal.
  - Готово/Отмена stay in a sticky footer at the bottom of the card.
- **Settings:** section links are buttons (the router owns the hash). They show as a sticky left column at ≥1100px and as a scrolling chip row below that.
- **Narrow screens (≤760px):**
  - The sidebar becomes a bottom tab bar, which is hidden on editor pages because the top bar leads back.
  - The file box moves into a folder button in the top bar.
- **Touch:** under `(pointer: coarse)`, buttons and small buttons get 44px hit areas.
- **Motion:** 150ms color transitions only. `prefers-reduced-motion` removes them. Settings jumps scroll instantly under reduced motion.

## Don'ts
- No raw colors or font sizes in rules.
- No inline styles (CSP).
- No Svelte transitions.
- No emoji as icons. Icons are the stroke set in `Icon.svelte`.
- No gradients or glows.
- No external font or CDN URLs.
