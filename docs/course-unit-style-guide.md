# English Course Unit HTML — Style Guide

This is the reference for authoring the English seminar/lecture tutorial pages
that live in the **external** course repos, not in this portal repo:

- Seminars: `en-2026/seminar_1.html`, `seminar_2.html`, ... in
  `https://github.com/pesout/generativni-ai-czu`
- Lectures: `en-2026/lecture_1.html`, `lecture_2.html`, ... in
  `https://github.com/Alzpeta/AIBR_Prednasky`

Give this file (and `course-unit-template.html` next to it) to whoever/whatever
generates a new unit. Copy the template, replace its placeholder content, keep
its structure and CSS/JS intact.

## How a unit gets on the site

1. You add/edit `en-2026/seminar_N.html` (or `lecture_N.html`) in the repo above.
2. `scripts/sync-course-repos.sh` mirrors that repo locally on the next portal
   deploy (`git pull`/`git clone`).
3. `GET /api/members/course-units/{lectures|seminars}` lists whatever
   `lecture_N.html` / `seminar_N.html` files it finds under `en-2026/` — there
   is no fixed count and no separate registration step. A new file just needs
   a portal deploy to show up as a new expandable unit on `/course-material`
   (English view).
4. When a member expands that unit, the portal fetches the raw file and drops
   it into a **sandboxed iframe** as `srcdoc`:
   `sandbox="allow-scripts allow-popups"` — no `allow-same-origin`, no forms,
   no top-level navigation.

That last point drives every constraint below.

## Hard constraints (because of the sandboxed iframe)

- **One self-contained file.** Everything — CSS and JS — must be inline in
  the `.html` file itself. There is no bundler, no shared stylesheet, no way
  to reference another file in the repo except through an absolute URL (or a
  `<base>` tag, see below).
- **No same-origin access.** The iframe has no `allow-same-origin`, so its
  script runs in an opaque origin: `document.cookie`, `localStorage`,
  `sessionStorage`, and `indexedDB` all throw or silently no-op. Don't use
  them. Scripts also cannot read or touch the parent page.
- **No top-level navigation, popups only.** A plain link navigates the
  iframe itself into a dead end. Any link that leaves the unit must open in a
  new tab: `<a href="..." target="_blank" rel="noopener noreferrer">`.
- **Scripts are allowed, but only for this document.** Tabs, copy buttons,
  and similar in-page interactivity are fine and expected. Don't add anything
  that assumes it can call back to the portal (no `fetch` to portal APIs, no
  `window.parent` access — it's blocked anyway).
- **Fixed-height, internally-scrolling viewport.** The iframe renders at a
  fixed height (currently `70vh`) inside the page, with its own internal
  scrollbar. Never build layouts that assume `100vh`/full browser viewport;
  design as a normal scrolling document.
- **Relative asset paths don't resolve on their own.** Because the raw HTML
  is injected via `srcdoc`, the document's base URL is `about:srcdoc`, not the
  file's real location. If a unit needs a sibling image/diagram placed next
  to it in `en-2026/`, add a `<base>` tag pointing at that folder's raw GitHub
  URL (see the commented-out example at the top of the template) so plain
  relative `src="diagram.png"` references work. Otherwise use fully-qualified
  `https://` URLs, or skip images — most seminar/lecture units should lean on
  text + code, not screenshots.

## Design tokens — match the site exactly

Colors are the same ones used across the rest of the portal
(`src/index.css`, documented in `src/lib/theme.ts`). Don't introduce new
colors; extend the token list in the template if something is genuinely
missing, using the same H S% L% convention (all colors are HSL, consumed as
`hsl(var(--token))` so opacity can be layered on with `hsl(var(--token) / 0.5)`).

| Token | Light | Dark | Use for |
| --- | --- | --- | --- |
| `--background` | `0 0% 100%` (#fff) | `0 0% 25%` (#404040) | page background |
| `--foreground` | `0 0% 25%` (#404040) | `0 0% 96%` (#f5f5f5) | body text |
| `--card` | `0 0% 100%` | `0 0% 35%` (#595959) | code block / callout surfaces |
| `--muted` | `0 0% 92%` (#ebebeb) | `0 0% 45%` (#737373) | subdued backgrounds, tab bars |
| `--muted-foreground` | `0 0% 55%` (#8c8c8c) | `0 0% 85%` (#d9d9d9) | secondary text |
| `--border` | `0 0% 92%` | `0 0% 45%` | borders/dividers |
| `--primary` | `359 89% 42%` (#C80C0F) | same | links, active tab, emphasis |
| `--primary-dark` | `0 100% 30%` (#9B0000) | same | link/button hover |
| `--primary-soft` | `0 78% 95%` (#FCE7E7) | `0 0% 45%` | eyebrow/badge background |
| `--info` | `97 94% 28%` (#388904) | same | info callouts |
| `--success` | `99 60% 40%` (#55A429) | same | success callouts, "Copied!" state |
| `--warning` | `56 100% 50%` (#FFED00) | same | warning callouts (pair with dark text) |
| `--danger` | `356 95% 46%` (#E30613) | same | danger callouts |

`prefers-color-scheme: dark` is the only signal available (there's no site
theme toggle inside an iframe document), so dark mode must be handled with a
media query, exactly like the template does. Every unit must look correct in
both.

Font: **Rubik**, loaded from Google Fonts exactly like the main site
(`index.html`), with a plain system-font fallback stack in case the network
request is blocked. Don't switch fonts between units.

Radii: `--radius-lg: 1rem` (cards), `--radius-md: 0.875rem` (callouts, code
blocks, tabs), `--radius-sm: 0.75rem` (buttons, small chips) — same scale as
the site's `tailwind.config.ts` (`lg`/`md`/`sm` derived from `--radius`).

## Components

Use the template's existing markup/CSS for these — don't reinvent them per
unit:

- **Eyebrow badge** (`.unit__eyebrow`) — "Seminar N" / "Lecture N" label
  above the `<h1>`.
- **Callouts** (`.callout--info|success|warning|danger`) — exactly four
  variants, each tied to one semantic color. Pick the one that matches intent
  (info = context, success = expected result/checkpoint, warning = common
  mistake or platform difference, danger = destructive/irreversible/costly).
  Don't add a fifth variant or reuse a color for something it doesn't mean.
- **Code block with copy button** (`.code-block`) — every snippet a learner
  is expected to run gets one. Never present runnable code without a copy
  button; never add a copy button to something that isn't meant to be pasted
  verbatim (e.g. a placeholder-heavy example) — use a callout instead.
- **Tabs, and nested tabs** (`.tabs`) — see below.

### The tab/switch pattern, and nesting

Use a tab group whenever content forks along an axis the learner picks once
and reads within (OS, package manager, language, framework version, ...).
Structure (see the template for a full working example):

```html
<div class="tabs" data-tabs>
  <div class="tabs__list" role="tablist" aria-label="Operating system">
    <button type="button" class="tabs__tab" role="tab" data-tab="windows" aria-selected="true">Windows</button>
    <button type="button" class="tabs__tab" role="tab" data-tab="macos" aria-selected="false">macOS</button>
  </div>
  <div data-tab-panels>
    <div class="tabs__panel" role="tabpanel" data-tab-panel="windows" data-active="true">...</div>
    <div class="tabs__panel" role="tabpanel" data-tab-panel="macos">...</div>
  </div>
</div>
```

**Nesting**: put another full `.tabs` block inside a panel — e.g. an outer
"Operating system" group whose "Windows" panel contains an inner "Package
manager" group. The script scopes every query with `:scope >` (direct
children only), so an outer group's script never touches an inner group's
tabs or panels and vice versa. This means nesting works to any depth with
zero extra code — just paste another `.tabs` block into a panel. Rules:

- Exactly one tab starts with `aria-selected="true"` / its panel with
  `data-active="true"` per group (first option, unless there's a clear
  default like "your OS").
- `data-tab` / `data-tab-panel` values only need to be unique **within their
  own group** — an inner group can reuse the same value as an unrelated
  outer group without conflict, but keep them descriptive (`windows`,
  `winget`) rather than generic (`a`, `b`) for readability.
- Keep nesting to two levels in practice (e.g. OS → package manager). If a
  snippet needs a third axis, prefer splitting it into a follow-up code block
  instead of nesting a third time — it stops being skimmable.
- Keyboard support (arrow keys, Home/End, roving tabindex) and ARIA
  (`role="tablist"/"tab"/"tabpanel"`, `aria-selected`) are already wired in
  the shared script — don't strip these attributes when copying the pattern.

### Copy-to-clipboard behavior

The copy button tries `navigator.clipboard.writeText` first (works in most
modern engines even for sandboxed content, especially with the iframe's
`allow="clipboard-write"` permission), and falls back to a hidden
`<textarea>` + `document.execCommand('copy')` if that API is unavailable —
`execCommand` doesn't depend on the Permissions API and works reliably
inside a sandboxed, non-same-origin iframe as long as the click itself
triggers it (which it does). Keep both paths; don't simplify to only one.

## Content structure for a unit

1. Header: eyebrow (`Seminar N` / `Lecture N`), `<h1>` title, one-sentence
   lede describing the outcome.
2. Body: normal `<h2>`/`<h3>` sections, short paragraphs, callouts where they
   add real signal (don't wrap routine text in a callout just for color),
   code blocks with copy buttons for anything runnable, tabs where content
   genuinely forks.
3. No footer/next-steps boilerplate needed — the portal already provides
   page chrome (tool access, other units) around the embedded content.

## Accessibility & responsiveness checklist

- Headings in order (`h1` once, then `h2`, `h3` — don't skip levels).
- Every interactive control is a real `<button>` (not a `<div onclick>`), so
  it's keyboard-reachable and has the right semantics for free.
- Color is never the only signal — callouts also carry an icon glyph and a
  left border, not just a background tint.
- Layout is mobile-first and reflows down to ~360px width; the template's
  `.unit` max-width (880px) plus its small-viewport media query already
  handle this — extend it, don't replace it with viewport units.
- Verify both `prefers-color-scheme: light` and `dark` before considering a
  unit done — check contrast on `--warning` (pairs with dark text, not
  white).

## Checklist before publishing a new unit

- [ ] Copied from `course-unit-template.html`, not written from scratch.
- [ ] Filename matches `seminar_N.html` / `lecture_N.html` (lowercase, single
      underscore, no leading zeros) and sits directly in `en-2026/`.
- [ ] No external CSS/JS files, no relative asset paths without a `<base>`
      tag, no calls back to the portal.
- [ ] Every runnable snippet has a copy button; every forking explanation
      uses tabs (nested where it's genuinely two axes, not more).
- [ ] Looks correct in both light and dark (`prefers-color-scheme`).
- [ ] Tab groups keyboard-navigable (try Tab, Arrow keys, Home/End) and only
      one tab/panel active by default per group.
- [ ] Reads fine at narrow widths (~360px) inside a scrolling pane — no
      `100vh`-based layout.
