# II. From idea to specification with a Claude Project

Before you write a single line of code, you turn your rough app idea into a **written specification** -- a Markdown file your coding agent will use as its source of truth. In this seminar you set up a dedicated **Claude Project** whose only job is to interview you about your idea and, at the end, hand you a polished `project-brief.md`.

> Prerequisites:
> - [Seminar 1](seminar_1.md) finished -- editor, Git, and a hosting account ready. You do not need any code yet.
> - A **Claude account** (free tier is enough to complete this). Sign up at [claude.ai](https://claude.ai).
> - A rough app idea. No idea yet? That is fine -- the coach will help you find one.

By the end you will have:

- A **Claude Project** configured with the "specification coach" instructions.
- A **guided conversation** where you present and refine your idea (features, a smart LLM feature, an n8n workflow, and a RAG / MCP / autonomous-agent verdict).
- A finished **`project-brief.md`** downloaded to your computer, ready for the next seminar's coding agent.

---

## 1) Why a specification first

The coming seminars build a real app with a coding agent (Claude Code), an LLM API "smart feature", and an n8n workflow. A coding agent is only as good as the brief you give it: a vague prompt produces a vague app, wrong data model, and hours of rework.

A **Project** in Claude is a workspace with its own persistent instructions and files, shared across every chat inside it. We give it a set of instructions that turn it into a **product & technical consultant**: it asks you a few questions at a time, proposes sensible defaults, protects your MVP from scope creep, and refuses to finish until the spec is genuinely buildable. The output is one clean English Markdown file.

> Think of this seminar as the "meeting with a senior developer" that happens *before* you start building.

---

## 2) Open Claude and create a Project

1. Go to [claude.ai](https://claude.ai) in your browser and log in.
2. In the left sidebar, click **Projects**, then **Create project** (or **New project**).
3. Give it a name -- e.g. `App spec coach` -- and an optional description like *"Turns my app idea into a build-ready spec."*
4. Create it. You now have an empty project with its own chat area.

> A Project keeps its instructions and any files across all chats inside it, so you can come back later, start a new chat, and the coach still behaves the same way.

---

## 3) Add the coach instructions

The Project's behaviour comes from a set of instructions we provide. You paste them into the project's **custom instructions** field once.

1. Open the instructions file: [`claude_project_instructions.md`](../claude_project_instructions.md). Open it in your editor (or on GitHub) and **copy its entire contents**.
2. In your Claude Project, open **Set project instructions** (also labelled **Add instructions** / the **Instructions** panel, depending on the interface).
3. **Paste the whole file** into that field and save.

That is the only setup. From now on, every chat you start inside this project follows those rules: it interviews you block by block, always offers defaults you can accept with one word, and ends by exporting a `project-brief.md`.

> Do not paste the instructions into a normal chat message -- they belong in the **project instructions**, so they apply to every conversation in the project without you resending them.

---

## 4) Present your idea and let the coach interview you

Start a new chat inside the project and say hello -- even a plain "hi" is enough to trigger the opening move. Then work *with* it:

- **Answer in whatever language you like.** The coach mirrors you (Czech or English), but the final document is always in English.
- **It asks 1--3 questions at a time**, each with concrete options and a suggested default. You can usually just reply "ok" to accept a default and keep moving.
- **Let it cut your scope.** If you pitch nine features, it will help you ship three to five and park the rest as "v2". That is the point -- a small, solid MVP beats a big, broken one.
- **Expect it to insist on four things**, because a good course project needs them:
  1. at least one **smart feature** -- something in your app that calls an **LLM API** (extract JSON from a document, summarise, classify, generate...);
  2. one **n8n workflow** -- an automation it co-designs with you (a trigger → an AI step → a tool like Gmail/Sheets → back to your app);
  3. an explicit **RAG and MCP verdict** -- it explains both and then judges honestly whether *your* app needs them (often "not needed", and that is a fine answer);
  4. an **autonomous-agent verdict** -- whether a chat assistant (WhatsApp / Telegram) that operates your app or triggers your workflow is worth building (again, "not needed" is a perfectly good answer).

Work through the whole interview. It walks these blocks in order: idea & positioning, MVP features, smart features, screens & flow, auth, data model, tech stack, branding & colours, error states, the n8n workflow, the RAG / MCP / autonomous-agent verdict, and a per-feature deep dive. Every few turns it prints a short ✅ / ⬜ checklist so you can see what is left.

> No idea at all? Tell it a hobby, a class you dislike, or a small daily annoyance. It will offer a few idea seeds sized right for this course (think: photo → which recycling bin, upload invoice → structured data, fridge contents → recipes).

---

## 5) Export your `project-brief.md`

When every block is answered, the coach summarises the whole picture and asks if you want to change anything. Once you are happy:

1. Tell it to **export**. It produces a single Markdown file named `project-brief.md`, filled in English using your answers.
2. Anything you accepted without much thought is marked `(assumption -- confirm before building)` -- read those lines carefully, they are the decisions most likely to bite you later.
3. **Download the file to your computer.** Use the download button if the coach offers one, otherwise copy the Markdown from the chat into a new file named `project-brief.md` in your editor. Keep it somewhere you can find it -- you will hand it to the coding agent in the next seminar. No Git yet; we set up the project repository then.

> You can re-export any time you change your mind -- just tell the coach what to update and ask for the file again, then download the new version over the old one.

---

## 6) Checkpoint

You are ready for the next seminar when:

- [ ] You have a Claude Project with the coach instructions in its **project instructions**.
- [ ] You completed the interview -- including a smart LLM feature, an n8n workflow, and a RAG / MCP / autonomous-agent verdict.
- [ ] `project-brief.md` is downloaded and saved on your computer.

In the next seminar you point a coding agent at this `project-brief.md` and start building the app for real.
