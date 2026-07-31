# XIV. Design systems and presentations: on-brand outputs about your project

You built the app, deployed it, hardened it, and mapped the law around it. Now the last mile that every real product needs: **telling its story**. This seminar turns *your repository* into polished, on-brand outputs -- first a **presentation** you can actually stand up and give, plus one-pagers, posters, docs, and more. Two engines do the work: **Claude Code** (the agent inside your repo, from seminars 1-13) and **Claude Design** (`claude.ai/design` -- a browser tool where you describe UI and an agent builds it live in React). What makes every output look like *your* product instead of a template is a **design system**.

> **Prerequisites:** a deployed app from the earlier seminars, reachable at `https://<surname>.aibr.cz`, and shell access to that server -- the setup step installs packages with `sudo` and serves files through your reverse proxy. Nothing here is destructive.

---

## 1) The big idea -- a design system is code, Claude Design is the viewer {#design-system}

A **design system** is the reusable visual language of your app expressed as **code**: **tokens** (colors, type, spacing, radii) plus **components** (button, card, input, nav). It lives *in your repository*, next to the app that uses it.

**Claude Design** (`claude.ai/design`) is a separate, browser-based tool: you prompt an agent ("build me a settings screen") and it renders working UI live from real React. Out of the box it uses generic components -- but point it at *your* design system and every screen, deck, or poster it produces is on-brand and made of your real parts.

The two tools are **two lenses on the same design-system code**, not two places you copy between:

| | Claude Code | Claude Design |
|---|---|---|
| **Where** | your terminal, inside the repo | the browser (`claude.ai/design`) |
| **You use it to** | *develop* -- build and change the app and its components | *design* -- lay out new screens, decks, and assets visually |
| **Works on** | the real files, real data, ships to production | a live canvas, throwaway sample data, exports to code/PDF |
| **The bridge** | `/design-sync` pushes your components **up** so Design builds with them | you can pull a Design project's files back **down** into the repo |

> **The one idea that removes most confusion:** the design system is *code in a repo*; Claude Design is a *consumer* of it, not a second copy. So you don't switch repos by mood -- you keep coding in the repo and periodically **sync** so the browser tool sees the latest. Both routes in the next section leave the **design system and the app together in one repository** -- the recommended shape for a solo project.

---

## 2) Two routes to a design system {#routes}

You need a design system before the on-brand outputs pay off, and you want it in **both places** -- in your repo (so the app and your outputs use it) and in Claude Design (so the browser agent builds with it). Pick the route that matches where you are; each one ends with the system in both places. **Route A is preferred and more likely for this course** -- your brand should live in your repo. Route B is for when you'd rather start in the browser.

### A) Build it in your repo, then push up (preferred)

Ask Claude Code to distil a design system out of the app you already built, then sync it to Claude Design:

```text
Read my CLAUDE.md files. Extract a design system from this app into a
dedicated folder (e.g. src/design-system/ or packages/ui/).
1. Pull the real values already in the app into design TOKENS: a colors.css /
   tokens file (brand colors, neutrals, semantic states), the type scale,
   spacing, radii, and shadows. Do not invent new values -- read them from the
   existing styles.
2. Collect the genuinely reusable UI into named COMPONENTS (Button, Card,
   Input, Badge, Nav) with a small variant/prop API, kept presentational
   (no data fetching).
3. Add a short README describing the tokens and how to use the components.
Follow CLAUDE.md; keep it building. Commit and push.
```

Then, from the repo, run the sync command:

```text
/design-sync
```

`/design-sync` compiles your components and uploads them to a **design-system project** on `claude.ai/design`. From then on, the Design agent builds with *your* Button, Card, and colors. **Your system now lives in both places** -- source of truth in the repo, mirrored in the browser.

> **`/design-sync` pushes the component library, not a finished artifact.** It uploads your reusable parts (buttons, cards, tokens) so the browser agent can *build* with them -- it does not beam a finished deck or page into the browser. It also shines only when the design system is a clear component library (ideally with a build step or a Storybook). If your app is mostly static HTML/CSS with no components (like these seminar pages), there is nothing to compile -- just sync the **tokens and CSS**, or build in the browser (Route B) and pull the look down.

### B) Create it in the browser, then pull it down

If you'd rather design visually first, build the system in Claude Design, then bring it into the repo so the app and the outputs share one source of truth.

**0) Create one in the browser (skip if you already have it).** In `claude.ai/design`, paste:

```text
Create a design system for <app name>. Define brand colors (a primary, neutrals,
and semantic success / warning / danger), a type scale, spacing, and radii, then
a core set of components -- Button, Card, Input, Badge, and Nav -- each with a
few sensible variants. Keep it clean and modern.
```

**1) Pull it down into the repo.** Back in Claude Code:

```text
Read my "<project name>" design system from Claude Design and bring it into
this repo under src/design-system/.
1. Import its tokens (colors, type, spacing) as a CSS/tokens file and wire it
   into the app's global styles.
2. Recreate its components in this project's framework, matching names and
   variants.
3. Add a README noting this mirrors the "<project name>" Claude Design project,
   so future changes stay in sync. Keep the app building. Commit and push.
```

Either route lands you in the same place: **one repo with the design system and app together, plus a matching project in Claude Design** you can design against.

---

## 3) A presentation about your app -- Claude Code + open-source tools {#presentation}

The headline output is a presentation you can stand up and give. This route is **pure Claude Code and has nothing to do with Claude Design** -- Claude Design builds decks visually in the browser (that's section 4). Here you stay in your repo, install a handful of **open-source tools** (Beamer, Pandoc, Marp, reveal.js, python-pptx), and let a **Claude Code subagent** drive them to build and publish decks straight from your code.

You'll do it in four moves: **create the subagent** once, **understand how it picks a story**, **install the toolchains** once, then **generate a deck with each tool**.

### 1) Create a "presenter" subagent

A **subagent** is a specialised Claude Code agent with its own instructions and tools, saved in `.claude/agents/`. You define it once; from then on "make a deck" runs the same playbook without you re-explaining it. Create it in your project **on the server where your app is deployed** -- that's where Claude Code will build and publish the decks. Run `/agents` in Claude Code and choose **Create new agent** (or create the file `.claude/agents/presenter.md` yourself) with the content below. This step only writes the file; nothing runs yet. These instructions *are* the whole playbook -- analysis, audience logic, and publishing rules -- so the agent carries them into every build:

```text
---
name: presenter
description: Builds and publishes on-brand slide decks about THIS project (Beamer, Pandoc, Marp, reveal.js, python-pptx). Use whenever asked to make a presentation, deck, or poster from the repo.
tools: Bash, Read, Write, Edit, Glob, Grep
---
You build and publish presentations about THIS repository. Work in three phases.

ANALYSIS (always first):
- Read AGENTS.md / CLAUDE.md and inspect the repo: README, manifests, routes,
  UI, docs, tests, and data files.
- Classify the project from real signals:
    startup / product     -> landing page, auth, billing, marketing copy, product UI
    scientific / research -> notebooks, datasets, .bib, papers, numpy/scipy stack
    internal tool         -> admin panels, ops scripts, no public marketing
    open-source library   -> public API, examples, docs site, package config
- Infer the most likely AUDIENCE and pick the matching narrative:
    startup    -> investor / demo-day pitch: problem, why now, solution, demo, traction, the ask
    scientific -> conference talk: motivation, method, experiments, results, limitations, future work
    internal   -> stakeholder review: goals, what changed, impact, next steps
    library    -> developer talk: what it does, API, adoption, roadmap
- Begin the deck with an "Assumptions" line naming the project type and audience
  you detected. If the signals are genuinely mixed, ASK ME ONE clarifying
  question before building; otherwise proceed with your best guess.
- Extract from the repo: project name, one-line pitch, the problem, the
  approach/architecture, the most important results or metrics, the tech stack,
  current status, and next steps. Build a 10-14 slide outline. Use only facts
  found in the repo; clearly mark anything you infer. If the repo has a design
  system, match its colors, type, and logo.

BUILD:
- Use the tool I name (Beamer, Pandoc, Marp, reveal.js, or python-pptx).
- Adapt the palette to the project type: serious/clean for scientific, bolder
  for startup. Keep the slide source (.tex/.md/.py) next to the final artifact.

PUBLISH (after every build):
- Put each build in /var/www/presentations/<YYYYMMDD-HHMM>-<tool>-<appname>/,
  with the slide source copied in beside the rendered file(s).
- Point the symlink /var/www/presentations/latest-<tool> at this build.
- chmod -R a+rX the build folder. NEVER copy .env, secrets, or the repo itself.
- Refresh the folder's index.html and print the full
  https://<surname>.aibr.cz/presentations/... URLs.
- If a build fails, show the relevant log lines and fix it; never leave a
  half-built folder behind.
```

### 2) How your subagent reads the room

Look at the **ANALYSIS** block you just gave it. Before writing a single slide, the subagent inspects the repo, decides what *kind* of project it is, and infers who will be in the room -- then tells a matching story. That is the difference between a deck that lands and one that flops: a smart consumer app gets pitched like a startup in front of investors, while a research calculation gets presented like a conference talk.

| If the repo looks like... | Audience it targets | Narrative & tone |
|---|---|---|
| **startup / product** (landing, auth, billing, product UI) | investors, demo day | problem → why now → solution → live demo → traction → **the ask** |
| **scientific / research** (notebooks, datasets, `.bib`, scipy stack) | a conference / committee | motivation → method → experiments → **results** → limitations → future work |
| **internal tool / utility** (admin panels, ops scripts) | stakeholders, your team | goals → what changed → impact → next steps |
| **open-source library** (public API, examples, docs) | fellow developers | what it does → API → adoption → roadmap |

> **Why it states its guess or asks.** A wrong audience guess wastes the whole deck. The instructions force the agent to print an **"Assumptions"** line (the type and audience it chose), or ask you **one** question when the signals are mixed -- so you correct it in five seconds instead of discovering it on stage.

### 3) One-time setup -- get the environment ready

The toolchains and the `/presentations/` folder only need to be set up **once**. This is the step that actually runs on the server.

> **Do this on the server where your app is deployed.** It installs system packages with `sudo` and publishes through your reverse proxy, so it must run where `<surname>.aibr.cz` lives -- not on your laptop.

Paste this to the presenter subagent; it is idempotent, so it's safe to re-run if a tool turns out to be missing:

```text
Use the presenter subagent, but first do a ONE-TIME SETUP on this server
(safe to re-run). Report a summary at the end.

1. Detect the deploy user and the app name from the current directory
   (~/apps/<appname>); remember <appname> for later.
2. Install the toolchains with sudo (skip anything already present):
   - LaTeX/Beamer + Metropolis + XeLaTeX, and Pandoc:
       sudo apt-get update
       sudo apt-get install -y texlive-latex-recommended texlive-latex-extra \
         texlive-fonts-extra texlive-xetex fonts-firacode pandoc
   - Node.js LTS (if missing), then: sudo npm install -g @marp-team/marp-cli reveal-md
   - Headless Chromium for Marp/reveal-md PDF & PPTX export:
       sudo apt-get install -y chromium-browser || sudo snap install chromium
     Remember its path as CHROME_PATH.
   - Python: python3 -m venv ~/.venvs/pptx && ~/.venvs/pptx/bin/pip install python-pptx
3. Verify each tool prints a version (xelatex, pandoc, marp, reveal-md,
   ~/.venvs/pptx/bin/python -c "import pptx"). Report any failure clearly;
   do not silently continue.
4. Create the publish directory and make it servable:
       sudo mkdir -p /var/www/presentations
       sudo chown -R $(whoami):www-data /var/www/presentations
       sudo chmod -R 2775 /var/www/presentations
5. Expose it at https://<surname>.aibr.cz/presentations/ : find the reverse proxy
   serving <surname>.aibr.cz (nginx or Caddy) and add a /presentations/ route
   that serves /var/www/presentations with directory listing, then reload the
   proxy. Confirm with: curl -sI https://<surname>.aibr.cz/presentations/
6. Print the installed versions, the publish path, the proxy change you made,
   and the live https://<surname>.aibr.cz/presentations/ URL.
```

> This is the only step that installs software and touches the web server. If anything fails, the subagent reports it rather than silently continuing.

### 4) Generate a deck with each tool -- try them all

With the environment ready, paste **one prompt per tool**. Each publishes to your `https://<surname>.aibr.cz/presentations/` URL -- open it in the browser to see the result before moving on. The subagent already knows how to analyse the repo and where to publish, so each prompt only has to name the tool. Try all five: they trade off differently between speed, polish, and how easy the output is to edit afterward.

**Beamer + Metropolis (academic PDF)**

```text
Use the presenter subagent: build a Beamer + Metropolis deck (PDF) about this
project. Compile with XeLaTeX (run it twice so references resolve), a title
slide, section dividers, one idea per slide, blocks for results. Publish it
and print the URL.
```

**Pandoc (one source -> PDF + PPTX + reveal.js)**

```text
Use the presenter subagent: from a single Pandoc Markdown source, produce three
artifacts -- a Beamer/Metropolis PDF, a PPTX, and a self-contained reveal.js
HTML deck. Publish all three and print the URLs.
```

**Marp (fast, modern HTML / PDF / PPTX)**

```text
Use the presenter subagent: build a Marp deck and export it as HTML, PDF, and
PPTX (use the Chromium path from setup). Publish and print the URLs.
```

**reveal.js (interactive web talk + PDF)**

```text
Use the presenter subagent: with reveal-md, build a static interactive site and
a PDF export. Make sure index.html sits at the build-folder root so it renders
in the browser. Publish and print both URLs.
```

**python-pptx (data-driven PowerPoint)**

```text
Use the presenter subagent: with python-pptx (run it from ~/.venvs/pptx), build
a data-driven PPTX. Pull real numbers from the repo -- test counts, endpoints,
metrics -- into a native chart slide. Publish and print the URL.
```

> **Where your decks land.** Each build is saved on the server under `/var/www/presentations/<timestamp>-<tool>-<appname>/` and served online at `https://<surname>.aibr.cz/presentations/` -- open that URL to browse every deck, or follow the `latest-<tool>` link for the newest of each kind.

---

## 4) Claude Design does more than slides {#outputs}

Claude Code isn't the only way to make a deck -- **Claude Design** builds one visually in the browser, and the same on-brand system drives many other outputs too. Once your design system is synced (section 2), open the project in `claude.ai/design` and describe what you need -- it builds it live, and you can export the result as an image, a PDF, or React code.

| Output | Good for | Starter prompt |
|---|---|---|
| **Pitch / slide deck** | demo day, class defence, client | "A 12-slide pitch deck for &lt;app&gt; using our design system." |
| **Landing page** | a public front for the app | "A one-page marketing site: hero, 3 features, screenshot, CTA." |
| **One-pager / leave-behind** | a single A4 summary to hand out | "A one-page A4 product sheet: problem, solution, key features, contact." |
| **Conference / research poster** | academic poster session (A0/A1) | "An A0 research poster: title, method, results figures, conclusions." |
| **Social / OG cards** | sharing links, launch posts | "A 1200×630 social share card with our logo, app name, and tagline." |
| **Email template** | onboarding, newsletters | "A responsive welcome email in our brand: header, body, one button." |
| **Infographic / diagram** | explain the architecture | "An architecture diagram: frontend, backend, AI, database as clean boxes." |
| **Report / whitepaper layout** | a formatted PDF write-up | "A formatted report cover + section layout for our project docs." |
| **Feature mockup / prototype** | design a new screen before coding | "Mock a settings screen with tabs, using our components." |

Four of the most useful, as ready-to-paste prompts. Because the browser agent doesn't have the subagent's instructions, tell it the audience directly (e.g. "for investors" or "for a conference"):

```text
Build a 12-slide pitch deck about <app name> using our design system, aimed at
<investors / a conference / my team>. Read the project summary I paste below for
the content. One idea per slide, a strong title slide with our logo, section
dividers, and a closing "ask" slide. On-brand colors and type throughout. Then
let me export it to PDF.
```

```text
A one-page landing site for <app name> using our design system.
Sections: a hero with the one-line pitch and a primary call-to-action, a row
of 3 feature cards, a real screenshot of the app, and a footer with our logo.
On-brand colors and type only. Make it responsive.
```

```text
An A0 portrait research poster for <project name> using our design system.
Zones: title + authors band at the top; left column with motivation and
method; center with the main results figure and a short caption; right column
with conclusions and next steps; a footer with logos. Legible from 2 meters --
large headings, generous spacing.
```

```text
A set of 3 social share cards (1200x630) for launching <app name>:
1) name + logo + tagline, 2) one standout feature with an icon,
3) a "try it at <surname>.aibr.cz" call-to-action.
Use our brand colors, type, and logo. Export each as a PNG.
```

> **Everything Claude Design makes is editable and exportable.** You can keep iterating in the browser ("make the hero darker", "swap the second feature"), then export to an image/PDF for a poster, or grab the React code to drop the landing page straight into your repo.

---

## 5) Export, review, and present {#export}

- **From Claude Code:** every build lands at `https://<surname>.aibr.cz/presentations/`, with a `latest-<tool>` link always pointing at the newest of each kind. Rebuild any time by re-pasting the tool's prompt to the presenter subagent -- a fresh timestamped folder appears and the `latest-*` link updates.
- **From Claude Design:** export the deck to **PDF**, share a **link**, or grab the **React code** to commit a landing page into the repo. Posters and cards export as **PNG/PDF**.
- **Review before you present.** The agent can invent facts and metrics -- check every number against the repo, and read the speaker notes out loud once. The subagent's instructions forbid publishing `.env`, secrets, or the repo, but glance at the published folder once to be sure.
- **Rehearse the demo** on the live URL, not localhost, and have a screenshot fallback in case the network fails.

**Checklist before you stand up:**
- [ ] Design system in **both** places (Route A or B) so every output is on-brand.
- [ ] Presenter subagent created, and the one-time setup run once.
- [ ] A deck generated with each tool and checked at your `/presentations/` URL.
- [ ] The "Assumptions" line the subagent printed matches your real audience.
- [ ] Every figure/metric verified against the repo; inferred items marked.
- [ ] Live demo rehearsed on `https://<surname>.aibr.cz`, with a screenshot fallback.

---

## 6) Recap

You now have a repeatable pipeline from *code* to *communication*:

- a **design system** in both places -- built in your repo and synced up (Route A) or created in the browser and pulled down (Route B);
- a **presenter subagent** in Claude Code whose instructions carry the whole playbook: it reads your repo, guesses the audience and states its assumption, installs the open-source toolchains once, then builds and publishes decks with Beamer, Pandoc, Marp, reveal.js, or python-pptx;
- **Claude Design** for on-brand visual outputs beyond slides -- landing pages, one-pagers, posters, social cards, diagrams.

Same repository, two engines, many on-brand outputs -- and a deck whose story fits whoever is in the room.
