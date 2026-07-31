# CLAUDE.md

Instrukce pro AI agenta pracujícího s tímto repozitářem. / Instructions for an AI agent working in this repository.

## What this repository is

Study materials for the course **Generativní AI** (part of the *AI Bridge* programme at KII PEF ČZU — Czech University of Life Sciences). The repository holds **two distinct kinds of material** — keep them apart:

- **Seminars / cvičení** — hands-on lab worksheets, the bulk of the repo. Each file walks a student through practical steps: setting up tooling, vibe-coding an app, prompt/context engineering, LLM APIs, deployment on a VPS, n8n workflows, MCP servers, local models, RAG, and moving the app to their own server.
- **Lectures / přednášky** — prose theory notes with diagrams (transformer architecture, generative media, LLM evaluation, agentic systems, legislation). Authored by Alžběta Pokorná and integrated into this repo; formerly a separate repository.

Both exist in a Czech and an English version, in four top-level folders (see the layout table).

The material is published as a **Jekyll / GitHub Pages** site (`_config.yml`). Plain Markdown, no build step to run locally beyond optional Jekyll preview.

The running example throughout the course is **Dayvoice** (voice-notes app, `github.com/pesout/dayvoice`). Infrastructure examples assume each student has a subdomain like `<jmeno>.aibr.cz` on a shared course VPS.

## Repository layout

Four content folders — two per language, one for seminars and one for lectures. The folders were renamed in July 2026: `cs-2026/` → `cviceni/`, `en-2026/` → `seminars/`. Older commits, issues, and external links may still use the old names.

| Path | What it is |
|---|---|
| `README.md` | Table of contents; one line per cvičení. **Keep in sync** when adding/renaming files. |
| `cviceni/cviceni1.md` … `cviceni12.md` | The 12 **Czech seminar** worksheets, in order. Numbered with Roman numerals in their H1. Cross-links between labs are relative *within this folder* (`cviceni6.md`); links to shared assets go up one level (`../data/...`). |
| `cviceni/ai-act/`, `czech-law/`, `gdpr/`, `nis2/`, `law/`, `operations/` | Standalone Czech reference microsites (`index.html`) on the legal and operational topics — AI Act, Czech law, GDPR, NIS2, a digital-law timeline, and application operations. Self-contained pages, not part of the seminar numbering. |
| `seminars/seminar_1.md` … | The **English seminar** version, which carries updates going forward. Files are named `seminar_N.md`. Same structure and conventions as the Czech labs. |
| `seminars/seminar_1.html` … | Rendered, styled HTML version of each seminar (the **design standard** — see below). |
| `seminars/assets/seminar.css`, `seminar.js` | Shared design system used by every `seminar_*.html`. Do not fork per-page; edit here to restyle all seminars at once. |
| `prednasky/` | **Czech lectures.** One folder per lecture, each holding `<topic>.md` plus its images. `prednasky/README.md` is the lecture index. |
| `lectures/` | **English lectures.** Same one-folder-per-lecture shape, but folder and file names are English and do not mirror the Czech ones 1:1 (see the mapping below). No index file yet. |
| `_config.yml` | Jekyll site title/description. |
| `data/` | Shared supporting assets (language-independent): sample CSVs (`sales_clean.csv`, `sales_messy.csv`), agent playbooks (`provoz.md`, `presentations.md`, `agents_example.md`), `openai-api-swagger.html`. Referenced from lab files as `../data/...`. |
| `docs/` | Templates and a style guide for the **external course portal** (`course-unit-style-guide.md`, `course-unit-template.html`). Copied in from the portal repo; describes that repo's contract, not this one's. |

### Lecture folders: Czech ↔ English

The two lecture sets overlap but are not a strict translation pair — English has three topics Czech does not, and Czech has two Czech-law-specific ones English does not. Check both before assuming a lecture exists in the other language.

| Czech (`prednasky/`) | English (`lectures/`) | Topic |
|---|---|---|
| `llm_funkce/llm_funkce.md` | `llm_functions/llmfunctions.md` | Capabilities of modern LLM systems |
| `llm_api/llm_api.md` | `api/llm_api.md` | LLM APIs, client–server |
| `vyvoj_sw/vyvoj_sw.md` | `llm_sw/llm_sw_develompment.md` | AI-assisted software development |
| `agentni_systemy/agentni_systemy.md` | `agents/agents.md` | Agentic systems & AI workflows |
| `generovani_medii/generovani_medii.md` | `media/media.md` | Generative AI beyond text |
| `evaluace_llm/evaluace_llm.md` | `evaluace_llm/evaluace_llm.md` | LLM evaluation (EN folder keeps the Czech name) |
| `llm_infrastruktura/llm_infrastruktura.md` | `infrastructure/infrastructure.md` | LLM infrastructure |
| `provoz_aplikace/provoz_aplikace.md` | — | Running an application (signpost page) |
| `legislativa/legislativa.md` | — | Legislation (signpost page) |
| — | `history/history.md` | Introduction to AI |
| — | `pe/prompt_engineering.md` | Prompt & context engineering |
| — | `transfomer/transformer.md` | Transformer architecture |

> Known cosmetic defects carried over from the source repo, left as-is so links don't churn: the folder `lectures/transfomer/` and the file `lectures/llm_sw/llm_sw_develompment.md` are misspelled, and `lectures/` has no `README.md` index. Fix only if asked.
>
> `prednasky/legislativa/legislativa.md` and `prednasky/provoz_aplikace/provoz_aplikace.md` link to `../upload/*.md` files that **were not integrated** — those links are dead. The equivalent content lives as HTML microsites under `cviceni/` (`ai-act/`, `czech-law/`, `gdpr/`, `nis2/`). Repointing them needs the author's decision, so don't rewrite them unprompted.

### Later English seminars (written)

These two English seminars are written (no longer draft stubs). Keep the `.md` and `.html` siblings in sync and follow the same conventions as the rest.

| File | Topic | Scope |
|---|---|---|
| `seminars/seminar_14.md` / `.html` | **Design systems & presentations** | A design system in both the repo and Claude Design (Route A `/design-sync` up, Route B create-in-browser then pull down); a **presenter subagent** (`.claude/agents/presenter.md`) that installs open-source toolchains once (Beamer, Pandoc, Marp, reveal.js, python-pptx) and builds/publishes on-brand decks; audience-aware narrative baked into the subagent; Claude Design outputs beyond slides. Self-contained — no longer depends on `data/presentations.md` (that playbook stays for the Czech track). |
| `seminars/seminar_15.md` / `.html` | **Moving the project** | Take the project off the shared course VPS. Option A: run it locally (install Git + an agent, clone, install deps, `.env`, a lightweight DB without Docker/Sentry, optional n8n, then develop in VS Code). Option B: your own server + domain (institutional VPS or Hetzner/alternatives, optional restore from the course snapshot via `aibridge@pef.czu.cz`, buy a domain, point DNS + subdomains, then follow seminar 3 to set up and deploy). Parallels `cviceni/cviceni12.md`. |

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
2. New lab → `cviceni/cviceniN.md` (and its English sibling `seminars/seminar_N.md`) with a Roman-numeral H1, prerequisites blockquote linking to earlier labs it depends on, then numbered `### N)` steps.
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

- **Structure:** Czech labs live in `cviceni/` (`cviceniN.md`); the English version lives in `seminars/` (`seminar_N.md`) and is the branch that **carries updates going forward**. Treat the Czech labs as the historical source of truth, but new/updated content may land in English first — check both before assuming one leads. Lectures follow the same split (`prednasky/` ↔ `lectures/`), except the two sets are not fully paired — consult the mapping table above.
- Translate into a *parallel* `seminars/seminar_N.md` file; never overwrite the Czech original. Keep the `seminar_N.md` numbering aligned with the corresponding Czech `cviceniN.md`.
- **Never translate:** code, commands, filenames, env-var names, URLs, product/tool names, `<placeholder>` tokens, and prompt examples that the student pastes verbatim.
- **Do translate:** headings, explanatory prose, table headers/cells that are prose, and `>` notes.
- Preserve **all** Markdown structure, link targets, code fences, and formatting exactly. A translated file must render identically in layout.
- Keep glossed technical terms: give the English term with a short native-language gloss on first use, mirroring the Czech pattern.
- Translate for a learner: clear, plain, consistent terminology. Build and reuse a small glossary across files so the same term is translated the same way everywhere.
- Update cross-links so a translated file links to translated siblings, not back to the Czech originals.

## The HTML seminar standard (`seminars/*.html`)

`seminars/seminar_1.html` is the **design template** for every English seminar. When adding a new HTML seminar, copy it and change only the `<main>` content — keep the `<head>`, header, OS switcher, and footer intact.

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
- **Don't** mix the two content types. Seminars are step-by-step worksheets; lectures are theory prose. Don't turn one into the other, and don't move files between the folders.
- **Don't** rename the content folders again without checking `docs/`. The external course portal syncs seminar/lecture HTML out of this repo by path; `docs/course-unit-style-guide.md` and `docs/course-unit-template.html` still document the pre-rename `en-2026/` paths. Whoever owns the portal has to update `scripts/sync-course-repos.sh` on that side.
- Preview locally with Jekyll only if needed: `bundle exec jekyll serve` (there is no Gemfile checked in; GitHub Pages builds on push).

## Quick checklist before finishing an edit

- [ ] Structure matches sibling `cviceni*.md` files (H1 numeral, `### N)` steps, `>` notes, tables).
- [ ] Dash style, cross-links, and `data/` links are correct.
- [ ] `README.md` Obsah updated if files were added/renamed/reordered.
- [ ] Commands/URLs/model IDs verified (or uncertainty flagged).
- [ ] No accidental language switch; no translated code/commands/placeholders.
