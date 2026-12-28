# Light mode plan (`apps/web`)

Date: 2026-12-28. Based on a code read at `32314b8`; nothing has been rendered or tested yet.

## Current state

Most of the plumbing already exists. Light mode is switched off more than it is missing.

| Piece | State |
| --- | --- |
| Light tokens (`:root`) and dark tokens (`.dark`) in `app/globals.css` | Present |
| `darkMode: "class"` in the shared Tailwind preset | Present |
| `next-themes` provider, `defaultTheme="dark"`, `enableSystem` | Present |
| `components/ui/ThemeToggle.tsx` | Present, but not rendered. Removed from `Nav` in `d318df5` |
| Footer and `app/error.tsx` | Forced dark with a `dark` class |

The light palette has not been exercised since the toggle was removed, and later work (contact wizard, related services, booking) was probably only checked in dark.

## Decisions

| Topic | Decision |
| --- | --- |
| Dark theme | The current dark palette, unchanged |
| Light theme | A new palette derived from the dark one (below) |
| Default theme | Follows the device setting |
| Navy panels and footer in light mode | Stay navy (assumed) |
| CMS | Out of scope, stays dark (assumed) |

## Light palette

Same three brand colors as dark, with the roles swapped: the warm cream that is dark mode's text becomes the background, and the navy background becomes the text. Coral stays the accent. This replaces the current cool off-white `:root` values.

| Token | Dark (unchanged) | Light (new) | Light HSL |
| --- | --- | --- | --- |
| `--background` | `#0D0D1C` | `#F9F4F1` | `27 41% 96%` |
| `--surface` | `#191929` | `#F1EAE4` | `27 30% 92%` |
| `--foreground` | `#F7F2ED` | `#0D0D1C` | `240 35% 8%` |
| `--muted` | `#8F8FA3` | `#57576B` | `240 10% 38%` |
| `--border` | `#2B2B3B` | `#DED5CE` | `27 20% 84%` |
| `--accent` (fills, borders) | `#E8603B` | `#E8603B` | `13 79% 57%` |
| `--accent-text` (new) | `#E8603B` | `#B33B19` | `13 75% 40%` |
| `--accent-foreground` | `#0D0D1C` | `#0D0D1C` | `240 35% 8%` |
| `--primary` | `#F7F2ED` | `#0D0D1C` | `240 35% 8%` |
| `--primary-foreground` | `#0D0D1C` | `#F9F4F1` | `27 41% 96%` |
| `--panel` | `#242438` | `#0D0D1C` | `240 35% 8%` |
| `--panel-foreground` | `#F0F0F5` | `#F7F2ED` | `27 41% 95%` |
| `--panel-muted` | `#9B9BB0` | `#9B9BB0` | `240 12% 65%` |
| `--warm-tile` | `#F9F5F0` | `#EEE2D8` | `27 40% 89%` |

`--panel-tint-bg` stays `240 35% 8%` in both. `--warm-tile` is deeper in light so the tile still stands out on a cream page; set the new value in `:root` and keep the current one in `.dark`.

Calculated contrast in light:

| Text | On background | On surface | On warm tile |
| --- | --- | --- | --- |
| Foreground | 17.64 | 16.13 | 15.09 |
| Muted | 6.45 | 5.90 | 5.52 |
| Accent text | 5.45 | 4.98 | 4.66 |

Navy on a coral button is 5.65:1, and coral on a navy panel is 5.65:1. Plain coral on the light background is only 3.12:1, so use it for fills, borders and icons, not text.

`--border` is for decorative dividers. Form inputs need a 3:1 edge, so give them a stronger one (for example a `foreground` opacity, checked in the browser).

## Phase 1: Apply the palette

1. Replace the `:root` values in `app/globals.css` with the table above. Leave `.dark` alone apart from adding `--accent-text`.
2. In `packages/config/tailwind.preset.js`, point `textColor.accent.DEFAULT` at `--accent-text`. This covers about 281 `text-accent` uses without editing them. Keep `accent.foreground` intact.
3. Inside navy panels (`bg-panel`, `bg-panel-tint`, `bg-texture-lines-panel`), set `--accent-text` back to `var(--accent)`. The darker coral would be hard to read on navy.
4. The CMS shares the preset, so define `--accent-text` in `apps/cms/app/globals.css` too. Without it, CMS accent text loses its color.

## Phase 2: Fix components that assume dark

| File | Problem | Fix |
| --- | --- | --- |
| `components/sections/ProjectCard.tsx:93-96` | On mobile, `text-white` sits on `bg-background`, so it disappears in light | `text-foreground` on mobile, white from `sm:` |
| `components/sections/Nav.tsx:99,258` | `border-white/10` and white inset shadow are invisible on light | Use `border-foreground/10`, theme-aware shadow |
| `components/PageIntro.tsx:36,45` | Hardcoded navy, so light users get a dark flash | Use background and foreground tokens |
| `components/Turnstile.tsx` | Widget follows the OS, not the site theme | Pass `theme: resolvedTheme` and re-render on change |
| `components/templates/ArticlePageTemplate.tsx`, `CaseStudyPageTemplate.tsx` | Colored badges use `-400`/`-600` shades | Check contrast on light, darken where needed |
| `lib/sanitize.ts` allows inline hex text color | Colors picked in the dark CMS editor may be unreadable on light | Check existing posts. Strip or override only if some are |
| `app/global-error.tsx` | Fully hardcoded dark | Leave dark. It replaces the root layout |

Also check by eye:

- Typography rules in `tailwind.config.ts` and both `prose` pages (`app/insights/[slug]`, `app/case-studies/[slug]`).
- `text-white` in `app/case-studies/[slug]/page.tsx:149,186` (fine only if inside a navy panel).
- Any light card nested inside a navy panel, which would inherit the bright accent.
- Low-opacity text and borders such as `text-foreground/55` and `border-border`.
- `CursorFollower` (uses `mix-blend-difference`, expected to work as is).

## Phase 3: Turn it on

1. In `ThemeProvider`, set `defaultTheme="system"` and keep `enableSystem`.
2. Set a new `storageKey`, so theme values saved by the old toggle do not override the device setting.
3. Render `ThemeToggle` in `Nav`, both the desktop bar and the mobile menu.
4. Give the toggle three states: System, Light, Dark. A two-state toggle would stop following the device after the first click, with no way back.
5. Add `viewport.themeColor` and `color-scheme` per theme, so scrollbars, form controls and mobile browser chrome match.

Ship phases 1 to 3 together. Once the default is System, every visitor with a light device gets light mode.

## Phase 4: Verify

Check each page in both themes at 390px and 1440px:

`/`, `/about`, `/how-i-work`, `/services`, `/services/[slug]`, `/case-studies`, `/case-studies/[slug]`, `/insights`, `/insights/[slug]`, `/contact`, `/book`, 404, error page, booking modal, mobile menu, loading skeletons.

- With System selected, the site follows the device, including a change while the page is open.
- Toggle choice persists across reload and navigation, with no flash and no hydration warning.
- Hover, focus, disabled, error and success states, especially in the contact wizard and booking flow.
- Contrast audit (axe or Lighthouse) on every page in light.
- Dark mode unchanged against screenshots taken before the work.
- CMS accent text unchanged.
- `pnpm typecheck`, `pnpm lint`, `pnpm build`.

## Not changing

- Service and case study images. They appear to be baked dark art (checked `Nafiz_Anam_SaaS_Product_Engineering_Service.png` only). They should read as dark cards on a light page. Light variants would be separate design work.
- Open Graph images and email templates.
- API, database and shared types.
