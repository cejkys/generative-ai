# Project Presentation Generator — Agent Playbook

A drop-in tutorial + prompt library for the in-repo code agent.

You (the human) are sitting in `~/apps/<appname>` with the full repository
and an autonomous agent that has read `AGENTS.md`, can analyze the code,
edit/create files, and has `sudo`. The server is reachable at
`https://<surname>.aibr.cz`.

This document teaches the agent how to turn *this project* into a polished
presentation using five different toolchains, and how to publish the result
so it is downloadable from `https://<surname>.aibr.cz/presentations/`.

> **How to use this file:** copy a prompt block (the fenced `text` blocks
> labelled **PROMPT**) and paste it to the agent from inside
> `~/apps/<appname>`. Run the **one-time setup prompt** first; after that any
> generation prompt can be pasted at any time.

---

## 1. Terminology

| Term | Meaning |
|---|---|
| **Agent** | The autonomous coding assistant running inside the repo. It reads `AGENTS.md`, inspects the codebase, runs shell commands with `sudo`, and writes files. |
| **VPS** | The Ubuntu virtual private server hosting both the web app and this agent. |
| **Reverse proxy** | The web server (usually **nginx**, sometimes Caddy) that terminates TLS for `<surname>.aibr.cz` and forwards traffic to the app. New URL paths like `/presentations/` are exposed here. |
| **Publish directory** | A single filesystem directory whose contents are served at `/presentations/`. Default: `/var/www/presentations`. |
| **Build** | One run of one tool that produces one or more output files (`.pdf`, `.html`, `.pptx`). |
| **Slide source** | The intermediate human-readable file the agent writes (`.tex`, `.md`) before compiling to the final artifact. |
| **Project type** | `scientific` or `startup` — the agent auto-detects this and changes the slide narrative accordingly (see §6). |

---

## 2. The toolchains

| Tool | Source format | Output | Best for | Needs a headless browser? |
|---|---|---|---|---|
| **Beamer + Metropolis** | LaTeX (`.tex`) | PDF | Academic / scientific talks, math, citations | No |
| **Pandoc** | Markdown (`.md`) | PDF (via Beamer), PPTX, reveal.js HTML | One source → many formats | Only for some HTML exports |
| **Marp** | Markdown (`.md`) | HTML, PDF, PPTX | Fast, clean, modern decks | Yes (for PDF/PPTX) |
| **reveal.js** (via `reveal-md`) | Markdown (`.md`) | Interactive HTML site, PDF | Web-hosted, animated, demo-friendly | Yes (for PDF) |
| **python-pptx** | Python script | PPTX | Data-driven decks templated from repo metrics | No |

A "headless browser" means Chromium running without a GUI; Marp and
reveal-md use it to rasterize slides into PDF/PPTX.

---

## 3. Conventions every build must follow

1. **Publish directory:** `/var/www/presentations` (created in setup).
2. **Per-build folder:** each build goes in
   `/var/www/presentations/<YYYYMMDD-HHMM>-<tool>-<appname>/`.
3. **Stable alias:** after a successful build, update the symlink
   `/var/www/presentations/latest-<tool>` → that build folder.
4. **Index:** regenerate `/var/www/presentations/index.html` listing every
   build with links (the setup step installs a small generator script).
5. **Permissions:** output files must be world-readable
   (`chmod -R a+rX`). Never expose the repo, `.env`, or secrets.
6. **Source kept beside output:** the `.tex`/`.md`/`.py` slide source is
   copied into the build folder next to the artifact, so a build is
   reproducible and reviewable.
7. **Print URLs at the end:** the agent always finishes by printing the full
   `https://<surname>.aibr.cz/presentations/...` links.

---

## 4. One-time setup prompt

Paste this **once**. It installs every toolchain, creates the publish
directory, wires up `/presentations/` on the reverse proxy, and drops in an
index generator.

```text
PROMPT — ONE-TIME SETUP

You are operating on an Ubuntu VPS. Read AGENTS.md for project context, then
set up a reusable presentation pipeline. Do all of the following idempotently
(safe to re-run) and report a summary at the end.

1. Detect the deploy user and the app name from the current directory
   (~/apps/<appname>). Store <appname> for later use.

2. Install system packages with sudo (skip any already present):
   - LaTeX/Beamer + Metropolis + XeLaTeX:
       sudo apt-get update
       sudo apt-get install -y texlive-latex-recommended texlive-latex-extra \
         texlive-fonts-extra texlive-xetex fonts-firacode pandoc
     (Metropolis ships in texlive-latex-extra as beamertheme-metropolis;
      XeLaTeX + Fira give it the correct modern look.)
   - Node.js LTS if `node -v` is missing or < 18 (use the NodeSource setup
     script or nvm), then:
       sudo npm install -g @marp-team/marp-cli reveal-md
   - Headless Chromium for Marp/reveal-md PDF & PPTX export:
       sudo apt-get install -y chromium-browser || sudo snap install chromium
     Determine the chromium binary path and remember it
     (export it as CHROME_PATH for later builds).
   - Python tooling in an isolated venv:
       python3 -m venv ~/.venvs/pptx
       ~/.venvs/pptx/bin/pip install --upgrade pip python-pptx

3. Verify each tool prints a version: xelatex, pdflatex, pandoc, marp,
   reveal-md, and `~/.venvs/pptx/bin/python -c "import pptx; print(pptx.__version__)"`.
   Report any failures clearly (do not silently continue).

4. Create the publish directory and make it servable:
   sudo mkdir -p /var/www/presentations
   sudo chown -R $(whoami):www-data /var/www/presentations
   sudo chmod -R 2775 /var/www/presentations

5. Expose it at https://<surname>.aibr.cz/presentations/ :
   - Detect the reverse proxy. If nginx is in use, find the server block
     serving <surname>.aibr.cz and add (without breaking existing config):

       location /presentations/ {
           alias /var/www/presentations/;
           autoindex on;
           autoindex_exatime off;
       }

     Then `sudo nginx -t && sudo systemctl reload nginx`.
   - If Caddy is in use, add an equivalent `handle_path /presentations/*`
     block with `root` + `file_server browse` and reload Caddy.
   - If there is NO reverse proxy and the app's backend serves the domain
     directly, instead add a static-file route to the backend that maps the
     URL path /presentations to /var/www/presentations with directory
     listing, following the framework already used in this repo
     (e.g. express.static + serve-index for Node, or
     StaticFiles for FastAPI, or send_from_directory for Flask). Make the
     smallest possible change and keep it isolated from app routes.
   - Confirm with: curl -sI https://<surname>.aibr.cz/presentations/ and
     report the HTTP status.

6. Install the index generator at /var/www/presentations/_mkindex.sh :
   a bash script that scans all build folders and writes index.html with a
   simple list of links (folder name, build time, tool, and each artifact).
   Make it executable. Every generation prompt will call it at the end.

7. Write /var/www/presentations/README so future builds know the conventions
   in section 3 of this playbook.

8. Print a final summary: installed tool versions, the publish directory
   path, the reverse-proxy change made, and the live URL
   https://<surname>.aibr.cz/presentations/ .
```

---

## 5. Generation prompts

All generation prompts share the same first phase, called **ANALYSIS**.
It is written once here and referenced by every tool prompt.

> **ANALYSIS (shared):** Read `AGENTS.md`. Inspect the repository: README,
> package manifests, directory structure, key modules, tests, API surface,
> and any docs. Determine the **project type** (`scientific` or `startup`,
> see §6) and extract: project name, one-line pitch, the problem, the
> approach/architecture, the most important results or metrics, the tech
> stack, current status, and next steps. Build a 10–14 slide outline using
> the structure for the detected project type. Use only facts found in the
> repo; clearly mark anything you had to infer.

### 5.1 Beamer + Metropolis (PDF)

```text
PROMPT — BEAMER (METROPOLIS)

Do the shared ANALYSIS (read AGENTS.md, inspect repo, detect project type,
build the outline).

Then create a Beamer presentation:
- Write slide source to a temp working dir as deck.tex.
- Use \documentclass{beamer} with \usetheme{metropolis}.
- Compile with XeLaTeX (so Metropolis uses Fira fonts). Run xelatex twice
  so the table of contents / references resolve.
- Title slide with project name + one-line pitch; section dividers between
  major parts; one idea per slide; use blocks for results; include a
  references frame only if the repo cites sources.
- Keep code snippets short and use the listings or minted-free \texttt style
  to avoid extra dependencies.

Publish:
- Create /var/www/presentations/<YYYYMMDD-HHMM>-beamer-<appname>/
- Copy deck.tex and the compiled deck.pdf into it.
- Update the symlink latest-beamer to this folder.
- chmod -R a+rX the build folder.
- Run /var/www/presentations/_mkindex.sh.
- Print the direct PDF URL under https://<surname>.aibr.cz/presentations/.
If xelatex errors, show the relevant log lines and fix the .tex, do not
leave a half-built folder.
```

### 5.2 Pandoc (Markdown → PDF / PPTX / reveal.js)

```text
PROMPT — PANDOC (MULTI-FORMAT)

Do the shared ANALYSIS.

Write one slides.md in Pandoc Markdown (level-1/2 headings as slide breaks,
a YAML metadata block with title/author/date). From that single source
produce three artifacts:
1. PDF via Beamer + Metropolis:
     pandoc slides.md -t beamer -V theme:metropolis --pdf-engine=xelatex -o deck.pdf
2. PowerPoint:
     pandoc slides.md -o deck.pptx
3. reveal.js HTML (self-contained):
     pandoc slides.md -t revealjs -s --embed-resources -o deck.html

Publish all three plus slides.md into
/var/www/presentations/<YYYYMMDD-HHMM>-pandoc-<appname>/, update
latest-pandoc, chmod -R a+rX, run _mkindex.sh, and print the three URLs.
Report any format that failed without aborting the others.
```

### 5.3 Marp (Markdown → HTML / PDF / PPTX)

```text
PROMPT — MARP

Do the shared ANALYSIS.

Write deck.md using Marp front-matter:
---
marp: true
theme: default
paginate: true
---
Use `---` to separate slides, a strong title slide, and Marp directives
(e.g. `<!-- _class: lead -->`) for section breaks. Choose `theme: gaia` or
keep `default` depending on whether the project type is startup (bolder) or
scientific (cleaner).

Build with the chromium path from setup (CHROME_PATH):
  marp deck.md -o deck.html
  marp deck.md --pdf -o deck.pdf
  marp deck.md --pptx -o deck.pptx

Publish deck.md + the three outputs into
/var/www/presentations/<YYYYMMDD-HHMM>-marp-<appname>/, update latest-marp,
chmod -R a+rX, run _mkindex.sh, print URLs. If PDF/PPTX export fails for a
missing browser, set --chrome-path / CHROME_PATH explicitly and retry once.
```

### 5.4 reveal.js (interactive web deck via reveal-md)

```text
PROMPT — REVEAL.JS

Do the shared ANALYSIS.

Write slides.md for reveal-md (use `---` for horizontal slides, `--` for
vertical/sub-slides, and a YAML front-matter block setting theme: black or
white and `revealOptions`). Favor a demo-oriented flow if the project is a
startup app (problem → live-feature walkthrough → traction → ask).

Produce two things:
1. A static, self-contained site:
     reveal-md slides.md --static site
2. A PDF export:
     reveal-md slides.md --print deck.pdf
   (uses headless chromium from setup; set the chrome path if needed).

Publish the `site/` folder, deck.pdf, and slides.md into
/var/www/presentations/<YYYYMMDD-HHMM>-revealjs-<appname>/. The site's
entry point must be reachable; ensure index.html sits at the folder root
(copy site/index.html structure intact). Update latest-revealjs,
chmod -R a+rX, run _mkindex.sh, and print:
- the interactive URL (…/site/ or the folder index)
- the PDF URL.
```

### 5.5 python-pptx (data-driven PPTX)

```text
PROMPT — PYTHON-PPTX

Do the shared ANALYSIS, and additionally pull concrete numbers from the
repo where they exist: test counts/coverage, lines of code, number of
endpoints/components, dependency counts, benchmark results, or any metrics
in docs. These become chart/figure slides.

Write build_deck.py that uses python-pptx (run it with
~/.venvs/pptx/bin/python) to generate deck.pptx:
- Title slide, agenda, problem, solution/architecture, a metrics slide with
  a native PowerPoint chart built from the extracted numbers, status,
  roadmap, and a closing slide.
- Use a consistent color theme; pick a serious palette for `scientific`
  and a bolder one for `startup`.
- Keep it dependency-light (python-pptx only).

Run the script, then publish build_deck.py + deck.pptx into
/var/www/presentations/<YYYYMMDD-HHMM>-pythonpptx-<appname>/, update
latest-pythonpptx, chmod -R a+rX, run _mkindex.sh, and print the URL.
If a metric can't be found, generate the chart from clearly-labelled
placeholder data and note that on the slide.
```

### 5.6 Build everything at once

```text
PROMPT — ALL TOOLCHAINS

Do the shared ANALYSIS once and reuse the same outline for all five
toolchains. Then execute the BEAMER, PANDOC, MARP, REVEAL.JS, and
PYTHON-PPTX prompts in sequence, each into its own timestamped build
folder. Continue past any single failure, then print a final table of
every artifact URL under https://<surname>.aibr.cz/presentations/ and note
which builds succeeded or failed.
```

---

## 6. How the agent adjusts: scientific vs. startup

During ANALYSIS the agent classifies the project from signals in the repo
(papers/`.bib`/notebooks/datasets/`requirements.txt` with scipy-stack →
*scientific*; landing pages, auth, billing, marketing copy, product UI →
*startup*) and selects the matching narrative:

**Scientific outline**
1. Title & authors
2. Abstract / motivation
3. Background & related work
4. Problem statement / hypothesis
5. Methods & system design
6. Implementation
7. Experiments & data
8. Results (charts/tables)
9. Discussion & limitations
10. Conclusion & future work
11. References

**Startup outline**
1. Title & one-line pitch
2. The problem
3. Why now
4. The solution / product
5. Live demo or key features (from the actual app)
6. How it works (architecture, lightweight)
7. Market / use cases
8. Traction & metrics
9. Roadmap
10. Team (if discoverable)
11. The ask / call to action

If classification is ambiguous, the agent states its choice and reasoning
on a notes line and proceeds with the closest fit.

---

## 7. Quick reference — what to paste

| Goal | Paste |
|---|---|
| First run on a fresh server | §4 One-time setup prompt |
| Academic PDF deck | §5.1 Beamer |
| One source, every format | §5.2 Pandoc |
| Fast modern deck (HTML/PDF/PPTX) | §5.3 Marp |
| Interactive web talk + PDF | §5.4 reveal.js |
| Metrics-heavy PowerPoint | §5.5 python-pptx |
| Produce all of them | §5.6 All toolchains |

All outputs land at: **https://&lt;surname&gt;.aibr.cz/presentations/**

---

## 8. Troubleshooting (give these to the agent if a build fails)

- **`xelatex: command not found`** → re-run setup step 2; ensure
  `texlive-xetex` installed. Beamer/Metropolis without XeLaTeX: fall back to
  `--pdf-engine=pdflatex` but expect default fonts.
- **Metropolis theme missing** → `texlive-latex-extra` not installed; install
  it, then `sudo mktexlsr`.
- **Marp/reveal-md PDF export hangs or errors** → headless browser missing or
  wrong path. Set `CHROME_PATH` (or `--chrome-path` / `--puppeteer...`) to the
  detected chromium binary; add `--no-sandbox` via the documented env var if
  running as root.
- **`/presentations/` returns 404** → reverse-proxy block not applied or not
  reloaded. Re-check which server serves `<surname>.aibr.cz`, re-add the
  location/handler, `nginx -t` then reload.
- **`/presentations/` returns 403** → permissions; run
  `chmod -R a+rX /var/www/presentations` and ensure the proxy user can
  traverse the path.
- **Files download as the wrong type** → fine for `.pptx`/`.pdf`; for the
  reveal.js site ensure `index.html` is at the served folder root so the
  browser renders instead of downloading.
- **Secrets risk** → never copy `.env`, keys, or the repo itself into
  `/var/www/presentations`; only the slide source + rendered artifacts.

---

## 9. Maintenance

- **List builds:** browse `https://<surname>.aibr.cz/presentations/` (autoindex
  or generated `index.html`).
- **Latest of a kind:** the `latest-<tool>` symlinks always point at the most
  recent successful build.
- **Prune old builds:** the agent may be told —
  *"Delete presentation builds in /var/www/presentations older than 30 days,
  keep every `latest-*` target, then rerun _mkindex.sh."*
- **Rebuild after code changes:** just paste the relevant §5 prompt again; a
  new timestamped folder is created and the index/symlinks update.
