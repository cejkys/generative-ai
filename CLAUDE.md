# CLAUDE.md

Instrukce pro AI agenta pracujícího s tímto repozitářem. / Instructions for an AI agent working in this repository.

## What this repository is

Study materials for the course **Generativní AI** (part of the *AI Bridge* programme at KII PEF ČZU — Czech University of Life Sciences). The content is a set of **hands-on lab worksheets** (cvičení), not prose lecture notes. Each file walks a student through practical steps: setting up tooling, vibe-coding an app, prompt/context engineering, LLM APIs, deployment on a VPS, n8n workflows, MCP servers, local models, RAG, and moving the app to their own server.

The material is published as a **Jekyll / GitHub Pages** site (`_config.yml`). Plain Markdown, no build step to run locally beyond optional Jekyll preview.

The running example throughout the course is **Dayvoice** (voice-notes app, `github.com/pesout/dayvoice`). Infrastructure examples assume each student has a subdomain like `<jmeno>.aibr.cz` on a shared course VPS.

## Repository layout

| Path | What it is |
|---|---|
| `README.md` | Table of contents; one line per cvičení. **Keep in sync** when adding/renaming files. |
| `cs-2026/cviceni1.md` … `cviceni12.md` | The 12 Czech lab worksheets, in order. Numbered with Roman numerals in their H1. Cross-links between labs are relative *within this folder* (`cviceni6.md`); links to shared assets go up one level (`../data/...`). |
| `en-2026/seminar_1.md` … | The **English** version, which carries updates going forward. Files are named `seminar_N.md`. Same structure and conventions as the Czech labs. |
| `en-2026/seminar_1.html` … | Rendered, styled HTML version of each seminar (the **design standard** — see below). |
| `en-2026/assets/seminar.css`, `seminar.js` | Shared design system used by every `seminar_*.html`. Do not fork per-page; edit here to restyle all seminars at once. |
| `_config.yml` | Jekyll site title/description. |
| `data/` | Shared supporting assets (language-independent): sample CSVs (`sales_clean.csv`, `sales_messy.csv`), agent playbooks (`provoz.md`, `presentations.md`, `agents_example.md`), `openai-api-swagger.html`. Referenced from lab files as `../data/...`. |

### Reserved / work-in-progress (do NOT overwrite)

These English seminars are **placeholders the author will write**. They exist only as draft stubs (a title, a "draft" banner, and a planned-scope outline). **Do not fill them in, expand them, or overwrite them unless explicitly asked to work on that specific seminar.**

| File | Reserved for | Planned scope |
|---|---|---|
| `en-2026/seminar_14.md` / `.html` | **Presentations & formatted outputs** | Use Claude Code to generate a slide deck / PDF / formatted docs about the project (builds on `data/presentations.md`). Includes a **fill-in presentation template** the student completes and presents. |
| `en-2026/seminar_15.md` / `.html` | **Moving the project** | Run the stack locally and deploy it to the student's own server (git/DB sync, own VPS + Docker/Traefik, own domain/DNS). Parallels `cs-2026/cviceni12.md`. |

## Language and audience

- **Primary language is Czech.** All lecture content is written in Czech. Preserve this unless the task is explicitly translation.
- Audience: university students, mostly beginners in dev/ops. Tone is practical, direct, and encouraging. It explains *why*, not just *what* (see the RAG intro in `cviceni11.md`).
- Technical terms (embedding, chunk, reverse proxy, headless browser, RAG) stay in English but are **glossed in Czech on first use** — keep that pattern.
- Commands, code, filenames, product names, and prompt examples stay verbatim; do not translate them.

## Formatting & style conventions (match these exactly)

Before editing, read 2–3 existing `cviceni*.md` files and mirror their structure. Observed conventions:

- **H1 title** with a Roman numeral: `# XI. Vlastní RAG systém s vektorovou databází`.
- **Numbered step subsections**: `### 1) Rychlá kontrola`, `### 2) Klíčové pojmy`, …
- **Blockquotes (`>`) for prerequisites, warnings, and side-notes.** Multi-line prerequisite lists are common at the top of a cvičení.
- **Tables** for tool comparisons and command references (`| Nástroj | Pro koho | Limity |`).
- **Fenced code blocks**: ` ```bash ` for shell, ` ```text ` (or bare ` ``` `) for prompt examples and config snippets. Prompt examples are shown as literal blocks the student copies.
- **Dash convention:** the source uses spaced double-hyphen `--` as the em/en-dash (e.g. `prostředí -- nastavení`). Some newer text uses `—`. **Match the surrounding file**; when in doubt use ` -- `. Never introduce plain unspaced hyphens as dashes.
- **Cross-references** between labs use relative links: `[cvičení 6](cviceni6.md)`. Use these liberally and keep them accurate.
- `<placeholder>` angle-bracket tokens for user-specific values: `<jmeno>`, `<surname>`, `<appname>`, `<složka>`. Keep this style.
- Section separators: horizontal rule `---` between major blocks.
- Czech typography: no space before `:`, sentences end with a period, use Czech quotation marks sparingly (existing text mostly uses plain `"`).

## Task: extending the material (new cvičení or new section)

1. **Read the neighbouring files first** to match voice, depth, and structure.
2. New lab → `cviceniN.md` with a Roman-numeral H1, prerequisites blockquote linking to earlier labs it depends on, then numbered `### N)` steps.
3. **Update `README.md`**: add a numbered entry in the Obsah list with the same `title -- one-line summary` format, and update the count/ordering.
4. Prefer **copy-pasteable, idempotent** commands and prompts (the `data/presentations.md` playbook is the gold standard — note "safe to re-run", explicit verification steps, and "report failures, don't silently continue").
5. Keep steps **runnable in order** on the assumed environment (Ubuntu 24 VPS, Docker, Traefik on `*.aibr.cz`, Node LTS, OpenAI Codex CLI). Reuse infra already established in earlier labs rather than re-introducing it.
6. When a step has a destructive or costly effect (deleting data, spending API credits, restarting services), flag it in a `>` note — consistent with the "zeptej se před destruktivní operací" rule in `cviceni1.md`.

## Task: improving the material

- **Accuracy over volume.** This is teaching material — a wrong command wastes a whole class. Verify commands, flags, package names, and URLs before changing them. If you cannot verify, say so rather than guessing.
- **Keep fast-moving facts current but sourced.** Model IDs (e.g. `gpt-5.3-codex`, `gpt-4o-mini`, `text-embedding-3-small`), pricing, CLI flags, and install URLs drift. When updating them, prefer official docs and note the check. Do not silently invent version numbers.
- **Consistency passes:** dead/renamed cross-links, `data/` links, heading numbering, dash style, and README ↔ file sync are high-value fixes.
- **Prefer the smallest correct change.** Match existing phrasing; don't rewrite a whole lab to fix one step.
- Fix typos and obvious factual errors directly; for pedagogical restructuring, explain the rationale.

## Task: translating the material

- **Structure:** Czech labs live in `cs-2026/` (`cviceniN.md`); the English version lives in `en-2026/` (`seminar_N.md`) and is the branch that **carries updates going forward**. Treat the Czech labs as the historical source of truth, but new/updated content may land in English first — check both before assuming one leads.
- Translate into a *parallel* `en-2026/seminar_N.md` file; never overwrite the Czech original. Keep the `seminar_N.md` numbering aligned with the corresponding Czech `cviceniN.md`.
- **Never translate:** code, commands, filenames, env-var names, URLs, product/tool names, `<placeholder>` tokens, and prompt examples that the student pastes verbatim.
- **Do translate:** headings, explanatory prose, table headers/cells that are prose, and `>` notes.
- Preserve **all** Markdown structure, link targets, code fences, and formatting exactly. A translated file must render identically in layout.
- Keep glossed technical terms: give the English term with a short native-language gloss on first use, mirroring the Czech pattern.
- Translate for a learner: clear, plain, consistent terminology. Build and reuse a small glossary across files so the same term is translated the same way everywhere.
- Update cross-links so a translated file links to translated siblings, not back to the Czech originals.

## The HTML seminar standard (`en-2026/*.html`)

`en-2026/seminar_1.html` is the **design template** for every English seminar. When adding a new HTML seminar, copy it and change only the `<main>` content — keep the `<head>`, header, OS switcher, and footer intact.

- **Styling and behaviour are shared**, not per-page: `assets/seminar.css` (design system) and `assets/seminar.js` (interactions). Restyle all seminars by editing those two files; never inline page-specific CSS/JS.
- **Brand palette** comes from the ČZU / PEF visual identity ([vizual.czu.cz](https://vizual.czu.cz)) and lives in `:root` CSS variables — use them, don't hardcode hexes:
  - `--czu-green #71BF44` (primary), `--czu-green-d #003719` (deep green), `--pef-gray #939598` (Pantone Cool Gray 9C), `--bg #f5f5f5`.
- **OS variants are switches, not duplicated pages.** A global segmented control (Windows / macOS / Ubuntu) in the header sets `data-os` on `<body>`; CSS reveals the matching `.os-block.os-<name>` and hides the others. The choice persists in `localStorage` and syncs across the whole page. Author every OS-specific instruction as an `.os-block os-windows|os-macos|os-ubuntu` div — never a static per-OS heading.
- Keep the `.html` and its `.md` sibling **in sync**: same steps, same commands, same order.
- Code blocks use the `.code` → `.code__bar` (`.code__lang` + `.code__copy`) → `<pre>` structure so the copy button and language label work. Escape `&`, `<`, `>` inside `<pre>`.
- No build step: these are static files served by GitHub Pages. Verify by opening in a browser and toggling the OS switch; check tag balance and that every `.code` has a `.code__copy`.

## Guardrails

- **Don't** change the language of existing Czech content unless the task is translation.
- **Don't** break the README ↔ files correspondence or the inter-lab cross-links.
- **Don't** commit or push unless asked. When you do, keep commits scoped to one logical change; match the existing terse commit style (`Update cv12`, `Fix links`).
- **Don't** add secrets, real API keys, or student-specific data to `data/`.
- Preview locally with Jekyll only if needed: `bundle exec jekyll serve` (there is no Gemfile checked in; GitHub Pages builds on push).

## Quick checklist before finishing an edit

- [ ] Structure matches sibling `cviceni*.md` files (H1 numeral, `### N)` steps, `>` notes, tables).
- [ ] Dash style, cross-links, and `data/` links are correct.
- [ ] `README.md` Obsah updated if files were added/renamed/reordered.
- [ ] Commands/URLs/model IDs verified (or uncertainty flagged).
- [ ] No accidental language switch; no translated code/commands/placeholders.
