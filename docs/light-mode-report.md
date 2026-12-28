# Light mode implementation report

Date: 2026-12-28. Plan: [light-mode-plan.md](light-mode-plan.md). Changes are uncommitted.

## Result

The public site has a light theme derived from the dark palette, follows the device setting by default, and has a System / Light / Dark toggle in the header. `apps/web` and `apps/cms` both build.

## What the plan missed

- **Forced dark sections.** Almost every section and page carried its own `dark` class (78 occurrences, including the header). Turning on the toggle alone would have changed very little. They are all removed. The footer, stats band, "How I Build" and navy panels were first kept navy, then made light on request.
- **Faded text.** Opacity values such as `text-foreground/35` were tuned on navy and are much fainter on cream. The light theme now raises them through three CSS variables; dark uses the values as written.
- **Panels.** In light, `--panel` and `--panel-tint-bg` are a deeper cream, one step below the page.

## Changes

| Area | Change |
| --- | --- |
| Palette (`app/globals.css`) | New light values, new `--accent-text` |
| Shared Tailwind preset | Text colors for accent, foreground and panel foreground |
| Theme behavior | Default `system`, new storage key `site-theme`, three-state toggle |
| Components | Header, intro overlay, project cards, case study hero, testimonial card, form borders, inline accent text |
| Turnstile | Follows the site theme, clears its token when the widget is rebuilt |
| Browser chrome | `themeColor` per theme |
| CMS | Defines `--accent-text` so it looks as before |

## Verification

Run locally against the dev database, in Chrome.

| Check | Result |
| --- | --- |
| Typecheck (web, cms) | Pass. CMS was checked before the last small web-only edits |
| Production build (web, cms) | Pass, with Tailwind "ambiguous class" warnings in web |
| Lint | Not run, the web app has no ESLint config |
| 12 pages, light and dark, 390px and 1440px | Screenshots reviewed (most at 1440px light) |
| Device setting changed with page open | Site follows |
| Toggle cycle and persistence after reload | Pass |
| Value saved by the old toggle | Ignored |

Contrast was counted with a script that compares each text element with its nearest solid background. It ignores background images, so treat it as a comparison, not a WCAG certification.

- Dark: low-contrast counts per page are the same before and after.
- Light: no page has more low-contrast items than the same page in dark.
- Light items still below AA are mostly decorative numbers, disabled calendar days, and faded "Read more" style links (about 3.2:1 to 3.8:1).

## Not tested

- Error page and loading skeletons.
- Contact wizard steps after the first, booking steps after date selection, form error and success states.
- Turnstile itself: it cannot connect from localhost.
- Safari, Firefox and real phones.

## Seen along the way, not changed

The browser blocks `GET /booking/config` from `localhost:3000` with a CORS error. It happened before these changes too.
