# IV. Building the app: frontend first, then chunk by chunk

In this seminar you turn `project-brief.md` into a working application, built entirely by **Claude Code** on your server. First you have the agent act as a **UI/UX designer** and write a frontend assignment, then implement that frontend on mock data. Then you have it break the rest of the app into small **implementation chunks** and work through them one at a time, pushing to GitHub after every step.

> Prerequisites:
> - [Seminar 3](seminar_3.md) finished: VS Code connected to your server over Remote-SSH, **Claude Code installed and authenticated**, and your repository cloned into your home directory with `project-brief.md` and a development `CLAUDE.md` committed and pushed.
> - `git`, `node`/`npm`, `python3`, and `docker` all working on the server (installed in seminar 3).

By the end you will have:

- An **`assignment/` folder** holding your frontend brief and the implementation chunks.
- A **`frontend/`** app implemented from a UI/UX design assignment, running on mock data, with its own nested **`frontend/CLAUDE.md`**.
- A set of **`assignment/chunk_1.md` … `chunk_x.md`** prompts that describe the rest of the build.
- The **full app implemented iteratively**, with a commit pushed to GitHub after each chunk.

---

## 1) Quick check from seminar 3

Connect to your server in VS Code (Remote-SSH), open a terminal in your repository, and confirm the ground from seminar 3 is in place:

```bash
cd ~/<repo>
claude --version                       # Claude Code installed
git --version && node -v && npm -v     # toolchain from seminar 3
python3 --version && docker --version
ls project-brief.md CLAUDE.md          # brief + development guidelines present
git log --oneline -1                   # your first commit
```

> If anything is missing, go back to [seminar 3](seminar_3.md) and complete it. In particular, the repository `CLAUDE.md` (engineering best practices, distilled from your brief) is what steers every step below.

---

## 2) How we build

We build the whole app with **Claude Code**, in two phases:

1. **Frontend first.** The agent writes a designer-grade frontend assignment from your brief, then implements it on **mock data** -- no backend yet. This gives you a clickable UI early.
2. **Then the rest, in chunks.** The agent splits the remaining work (backend, features, wiring the frontend to real APIs) into small, independent **chunk** files. You implement them one at a time, testing and pushing after each.

Everything the agent designs is written to files in an **`assignment/`** folder, so each step has a clear, reviewable brief you can edit before building. Claude Code automatically loads the `CLAUDE.md` files it finds (repository root now; `frontend/` and `backend/` as you add them), so it always has the right context for the folder it is working in.

> Why files, not one long prompt? A written assignment you can read and correct beats a giant prompt you cannot. It also becomes documentation, and lets the agent re-read exactly what it agreed to build.

---

## 3) Write the frontend design assignment

Start Claude Code in your repository and have it act as a **professional UI/UX designer**, turning your brief into a concrete frontend assignment saved to `assignment/frontend.md`.

```bash
cd ~/<repo>
claude
```

Paste this prompt:

```text
You are a professional UI/UX designer. Read @project-brief.md -- it defines this
application: its purpose, users, features, and intended solution.

Produce a semi-technical FRONTEND ASSIGNMENT and save it as
assignment/frontend.md (create the assignment/ folder if needed). It is the brief
a frontend engineer will build from, so it must be concrete and complete, yet
say nothing about backend internals. Include:

## Overview
One paragraph: what the UI is for and who uses it, distilled from the brief.

## Screens and pages
Every screen the MVP needs. For each: its purpose, the layout of elements
(header, navigation, forms, lists, cards, modals), and the primary actions.

## Navigation and user flows
How the user moves between screens, plus 2-4 step-by-step flows for the main
tasks.

## Visual design
A concrete design language: colour palette (with hex values), typography scale,
spacing, corner radius, elevation, and light/dark handling. Base it on any brand
or colours in the brief; where the brief is silent, propose a modern, clean,
accessible system and say that you did.

## Components
An inventory of reusable components (buttons, inputs, cards, nav bar, empty
state, toast, ...) with their variants and states (default, hover, focus,
disabled, loading).

## States
Empty, loading (skeletons), and error states for each data-driven screen.

## Responsiveness
Mobile-first behaviour and how each screen reflows on larger screens.

## Accessibility
Concrete targets: WCAG AA contrast, visible focus, keyboard operability, labels
and alt text.

## Backend touchpoints
Everywhere the UI would call the backend, mark it "TODO: connect to API" and
specify the shape of the mock data to use meanwhile. In this phase the frontend
runs on mock data only.

Keep it practical and skimmable. After writing the file, summarise it so I can
adjust before we build.
```

Read `assignment/frontend.md` in VS Code and correct anything -- screens, colours, flows. This file is the source of truth for the next step, so it is worth a few minutes.

---

## 4) Implement the frontend and its `CLAUDE.md`

Now have the agent build the frontend from that assignment into `frontend/`, and nest a `frontend/CLAUDE.md` that carries frontend-specific context and best practices. In the same Claude Code session, paste:

```text
Implement the frontend described in @assignment/frontend.md into the frontend/
directory. Follow the engineering rules in CLAUDE.md (test-driven where it makes
sense, linter and formatter clean, small commits).

Requirements:
- Use the frontend stack named in @project-brief.md / CLAUDE.md (typically React
  + Vite + Tailwind). If none is fixed, choose a modern, widely-used stack and
  note the choice.
- Build every screen, the navigation, and the components from the assignment,
  running entirely on mock data. At each backend touchpoint leave a clear
  "TODO: connect to API" and put the mock in one place so it is easy to swap
  later.
- Implement the visual design (palette, typography, spacing, light/dark) as a
  small, reusable design-system layer -- not ad-hoc styles scattered per
  component.
- Set up linting, formatting, and a test runner; add a few component tests for
  the core UI.

Then create frontend/CLAUDE.md as the standing context for frontend work here:

## Frontend
What it is and where it fits.
## Tech stack
Exact framework, language, styling, test runner, linter/formatter.
## Commands
The exact commands to install, run the dev server, test, lint, and build.
## Structure
Where pages, components, the design system, and mock data live.
## Conventions
Component naming, file layout, styling approach, accessibility expectations, and
the rule: when you add a screen or component or change the structure, update this
file.

Finally, start the dev server and confirm the app runs on mock data with no
errors. Then commit and push.
```

Approve the steps as it works. When it starts the dev server, open the forwarded URL (VS Code offers to open it, or check the **Ports** panel) and click through your screens. It should look like the assignment and run on mock data.

> The frontend now has two layers of context: the repository `CLAUDE.md` (how we work) and `frontend/CLAUDE.md` (this app's stack and conventions). Claude Code loads both automatically when it works inside `frontend/`.

---

## 5) Break the rest of the app into chunks

With the frontend in place, have the agent split the remaining work into small, independent **chunk** files -- the same idea as the classic "chunk extraction", but written to `assignment/` and built around `CLAUDE.md` instead of `AGENTS.md`. In Claude Code, paste:

```text
Read @project-brief.md and the current repository. The frontend/ app already
exists (built from @assignment/frontend.md, running on mock data). Split the
REMAINING work to build the full app into independent implementation chunks, and
save each as assignment/chunk_1.md, assignment/chunk_2.md, ... Each file is a
self-contained prompt I will hand back to you, one at a time.

Chunk plan:
1. chunk_1 = backend initialisation: project structure, dependency manifest, a
   runnable base server, .env.example plus .env in .gitignore.
2. chunk_2 = project context files. The root CLAUDE.md and frontend/CLAUDE.md
   already exist -- update the root one to describe both apps, and create
   backend/CLAUDE.md (backend tech stack, how to run and test, API structure,
   database schema, how to add an endpoint). Include the rule: when you add a
   feature or endpoint or change structure, update the relevant CLAUDE.md.
3. Following chunks = one feature or API endpoint each, small enough to implement
   and test on its own.
4. One chunk = connect the frontend to the backend: replace the frontend mock
   data with real API calls at the "TODO: connect to API" markers.
5. Final chunk = end-to-end testing and polish.

EXCLUDE these -- each gets its own dedicated seminar later, so building them now
just means redoing them properly:

- AI / LLM smart features -- any feature that calls an LLM or AI API (OpenAI and
  similar): text generation, summarisation, extraction, classification, image or
  audio processing, a chatbot. Built in seminar 6. Always deferred, even if the
  whole app is an "AI app" -- seminar 6 is where the LLM abstraction layer and
  every smart feature get built.
- Advanced building blocks -- a RAG system (search / answers over your own
  documents), an MCP server, an n8n workflow, an autonomous agent, or a local
  LLM on the server. Each has its own later seminar.

For the advanced building blocks there is one rule: DEFER them when they are one
part of a larger app, but BUILD them here when the whole project IS that thing.
Example: a notes app that also happens to answer questions over your documents --
the RAG part waits for its seminar. But if your entire MVP is a RAG assistant (or
an MCP server, an n8n automation, an agent), that is the core of the app and you
build it here in chunks like any other feature. The test: "if I remove this, is
there still an app?" If yes, defer it; if no, build it.

Ordinary third-party integrations (maps, weather, payments, email, calendars,
...) ARE in scope -- build them here.

Where an excluded feature appears in the UI, keep its placeholder/mock and leave
a "TODO: <topic> (its seminar)" note -- e.g. "TODO: LLM API (seminar 6)", "TODO:
RAG (later seminar)". Do not create a chunk for it.

For every chunk file include:
- Title and a short description.
- Exactly what to do (concrete steps).
- Which files it creates or changes.
- How to verify it is done (tests / commands / what to observe).
- Dependencies on earlier chunks.
- A reminder to follow the repo CLAUDE.md rules: test-driven, keep
  lint/format/type-check clean, Conventional Commits.
- End every chunk with the line: "Commit and push."

When done, list the chunk files you created with a one-line summary of each.
```

Skim the generated `assignment/chunk_*.md` files. Reorder, merge, or split them if the plan does not match how you want to build. A good chunk is one you can implement and verify in a single sitting.

---

## 6) Implement chunk by chunk, pushing each time

Now work through the chunks in order. For each one, in Claude Code:

```text
Implement @assignment/chunk_1.md. Follow it exactly, and follow CLAUDE.md. When
done, run the verification the chunk lists, then commit and push.
```

Then repeat with `@assignment/chunk_2.md`, `@assignment/chunk_3.md`, and so on. The loop for every chunk:

1. **Point the agent at the chunk file** (as above). For a large or risky chunk, press `Shift+Tab` into **Plan** mode first and review the plan before letting it edit.
2. **Let it implement**, approving actions. It writes tests, then code, keeping the linter clean -- per your `CLAUDE.md`.
3. **Verify** using the chunk's own criteria: run the tests, hit the endpoint, click the screen. Do not take "done" on trust.
4. **If something is wrong**, describe the failure precisely (error message, what you expected) and let it fix, then re-verify.
5. **Commit and push** -- each chunk ends with a push, so GitHub always has a working checkpoint. You can let the agent do it or run it yourself:

```bash
git add -A
git commit -m "feat: <what this chunk added>"
git push
```

> **Never commit secrets.** Before the first push that touches the backend, confirm `.env` is in `.gitignore` and only `.env.example` (empty values) is tracked. Fill real values into `.env` by hand on the server -- do not paste them into prompts.

Keep going until the last chunk (end-to-end testing) is done and pushed. After the frontend↔backend chunk, your screens run on real data instead of mocks.

---

## 7) Checkpoint

You are ready for the next seminar when:

- [ ] `assignment/frontend.md` exists and the `frontend/` app runs on mock data.
- [ ] `frontend/CLAUDE.md` documents the frontend stack, commands, and conventions.
- [ ] `assignment/chunk_1.md … chunk_x.md` describe the rest of the build.
- [ ] The backend is initialised and `backend/CLAUDE.md` exists.
- [ ] The frontend is wired to the backend (mock data replaced by real API calls).
- [ ] Every chunk was implemented, verified, committed, and **pushed** -- GitHub reflects the current app.

In the next seminar you deploy this working app live on your subdomain; the one after gives it its LLM-powered smart features. Any advanced building blocks you deferred here -- RAG, an MCP server, an n8n workflow, an autonomous agent, or a local LLM -- each get their own later seminar.
