# XV. Moving your project: run it locally or on your own server

Your app has lived on the shared course VPS at `<surname>.aibr.cz` since seminar 3. That server is temporary -- **it will be deleted at the end of the course.** This final seminar makes your project outlive it. You have two ways to keep it alive, and you can do either one (or both):

- **Option A -- run it locally** on your own computer. Free, fast, and the natural home for continued development.
- **Option B -- your own server and domain.** Keep it online for real users, at a web address you control.

> **Prerequisites:** your project on the course server, from seminars 3-14, with its code on GitHub. A GitHub account and your SSH key (seminar 1). For Option B: a payment card (a small server + a domain costs a few euros a month) and an email address.
>
> **Wherever the steps differ by operating system or by tool, this seminar shows a switch** -- pick the tab that matches you. The first tab is the default (usually Windows, or the option most people take).

---

## 1) Why you're moving it -- and your two options

Everything on the course server was built for a *class*: one box per student, all apps in **Docker** containers behind a shared **Traefik** reverse proxy, HTTPS on an `*.aibr.cz` subdomain, error monitoring, backups. That is production scaffolding. To keep working on your app you don't need all of it -- you need the app and its data. To keep it *online*, you need a server and a domain of your own.

| | Option A -- local | Option B -- your own server |
|---|---|---|
| **Goal** | keep developing | keep it online for users |
| **Cost** | free | ~3-8 €/mo server + ~10-15 €/yr domain |
| **You get** | the app running on `localhost` | the app at your own domain over HTTPS |
| **Infra you keep** | just the app + a small database | the full stack (Docker, Traefik, domain) |
| **Effort** | ~30 min | ~1-2 hours (mostly following seminar 3) |

> **Do both if you can.** Run locally to develop comfortably, and deploy to your own server when you want to show it to the world. The local copy is also your safety net if a server ever dies.

---

## 2) Before anything: save all your work

Whichever option you pick, first make sure **nothing on the course server exists only there.** Two things must be saved: your **code** (to GitHub) and your **data** (a file you download). Do both now, from the course server -- connect to it one last time with VS Code Remote-SSH, exactly as in seminar 3.

### 2.1) Push your code to GitHub

Open a terminal in your project folder on the server and get every change up to GitHub. Do it with your agent (it also fixes common push problems for you) or by hand.

**With your AI agent (default)** -- start the agent in the repo and paste:

```text
Commit and push all my work in this repository to GitHub, safely:
1. Check I can authenticate to GitHub: run `ssh -T git@github.com`.
2. Show me `git status` and a one-line summary of what changed.
3. Stage everything EXCEPT secrets (never add .env or key files), write a clear
   commit message, commit, and push to the current branch.
4. If the push is blocked (branch diverged, need to pull first, wrong remote,
   auth error), diagnose and fix it and explain what you did. Do NOT force-push.
Confirm at the end that GitHub is up to date.
```

**By hand** -- run:

```bash
cd ~/<repo>
git status                     # see what is uncommitted
git add -A
git commit -m "chore: final state before moving off the course server"
git push
```

> If `git push` is rejected because the remote moved ahead, run `git pull --rebase` and then `git push` again.

### 2.2) Check it really arrived on GitHub

Don't trust "it probably pushed" -- confirm it in your browser:

1. Open [github.com](https://github.com) and log in.
2. Go to your repository (your avatar → **Your repositories**, or straight to `github.com/<username>/<repo>`).
3. Above the file list, look at the **latest commit** and its timestamp. It should say **"now"**, **"a few seconds ago"**, or **"1 minute ago"** -- and show the message you just committed.

> **If the timestamp is hours or days old, your push did not go through.** Go back to step 2.1, read the error the agent or Git printed, and fix it before continuing. Everything below assumes your code is safely on GitHub.

### 2.3) Save your data (database and uploads)

If your app stores data you care about, export it on the server and download it. Start your agent on the server and paste:

```text
This project stores data on this server (a database, and maybe uploaded files).
1. Show me exactly where that data lives.
2. Export it into a single portable file in my home directory -- a database dump,
   plus a tar of any uploads. Do NOT include .env or any secrets.
3. Write clear, step-by-step instructions for importing this dump into a fresh
   copy of the app on another machine, and SAVE them as
   assignment/database-recovery.md in this repository.
Finally, print the exact filename of the dump and its full path.
```

Keeping the import steps in `assignment/database-recovery.md` means they **travel with your code** -- later, your agent can follow them to restore the data on your laptop (step A5) or on your own server (Option B). The exact commands depend on your database and schema, which is why we let the agent write them down now while it can see the running system. Commit that file:

```bash
git add assignment/database-recovery.md
git commit -m "docs: how to restore the database"
git push
```

Now download the dump file to your computer. Pick how:

**In VS Code (default)** -- with VS Code still connected to the server over Remote-SSH: open the Explorer (`Ctrl+Shift+E`), find the dump file in your home folder, **right-click it → Download…**, and choose where to save it on your computer.

**In the terminal (scp)** -- run this **on your own computer** (a local terminal or PowerShell, *not* the server), replacing the filename and your server's IP:

```bash
scp root@<IP_ADDRESS>:~/<dumpfile> .
```

This copies the dump into the current folder on your machine. Use the exact filename the agent printed.

> **This is the point of no return you're guarding against.** Once the course server is deleted, anything not on GitHub (or downloaded) is gone. Ten minutes here saves your whole project.

---

## Option A -- run it locally

The goal: the same app running on your own machine at `http://localhost:...`, ready to develop. You'll install Git and a coding agent, clone the repo, open it in VS Code, let the agent install what the project needs, add a local database (and restore your data), set your `.env`, then run it.

### A1) Install Git

Git clones the repository and keeps syncing your changes. Install it for your operating system, then verify.

**Windows (default)** -- in PowerShell:

```powershell
winget install --id Git.Git -e
```

**macOS** -- in Terminal (needs [Homebrew](https://brew.sh)):

```bash
brew install git
```

**Ubuntu / Debian** -- in Terminal:

```bash
sudo apt update && sudo apt install -y git
```

Verify (open a **new** terminal so the change takes effect):

```bash
git --version
```

If you have never used Git on this computer, set your identity once:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### A2) Install a coding agent

You drove the whole course with a coding agent; install one locally so it can do the same here -- read the repo, install dependencies, and run the app.

> **Your course subscription may be ending.** The Claude plan (or other access) you used during the course can expire soon, or already have. Check whether it still works (start the agent and try a small task). If it doesn't, you'll need your own access -- a subscription or an API key. The comparison below helps you choose.

**A coding agent is two parts** -- worth knowing before you pick one:

- the **harness** -- the tool that reads your files, runs commands, and edits code (a terminal app or an editor extension);
- the **model** -- the LLM "brain" it thinks with (e.g. Claude, GPT, Gemini).

You need both: the harness installed on your machine, and access to a model via a **subscription or an API key**.

| Agent | How it runs | Rough cost (mid-2026, changes fast) | Notable model | Best for |
|---|---|---|---|---|
| **Claude Code** (course default) | terminal + editor extension + cloud | Pro ~$20/mo, Max ~$100-200/mo; no free tier | Claude Sonnet / Opus | long multi-file refactors -- what you already know |
| **OpenAI Codex** | terminal + editor extension + cloud | bundled with ChatGPT plans (Free tier upward) | OpenAI GPT-5.x | closest alternative; strong at parallel/async work |
| **GitHub Copilot** | inside VS Code (+ cloud agent) | Pro ~$10/mo -- **free for verified students** | several (Claude / GPT) | cheapest start, deepest GitHub integration |
| **Cursor** | its own editor (a VS Code fork) | free tier, then ~$20-200/mo | Composer + others | the best all-in-one editor experience |
| **Google Antigravity** | terminal + desktop app | Google AI Pro / Ultra | Gemini | if you live in Google's stack (it replaced the old Gemini CLI) |
| **Jules** | cloud, asynchronous | public beta | Gemini | file a task, it works in the background and opens a pull request |
| **Mistral Vibe + Devstral** | terminal + IDE; open-source CLI | CLI free; models via API or self-host | Devstral 2 | keeping code in-house / self-hosting |
| **Kimi Code** | terminal | metered, low per-token | K2.7 / K3 (open weights) | cost-optimising heavy, automated usage |
| **OpenHands** | terminal + web UI | open source; hosted option too | any model you plug in | maximum control and auditability |

> **Two honest caveats.** (1) This space changes **monthly** -- models, prices, and even which tools exist shift fast (Google's free Gemini CLI, for example, was retired and folded into Antigravity in mid-2026), so treat the table as a starting point and check the vendor's own page. (2) A benchmark score you read online is a *model* score, not an *agent* score -- the same model performs very differently inside different tools. The only test that really counts is running a few of your own tasks through two finalists. We used **Claude Code** in the course, but any of these can carry your project forward.

Now install the one you chose:

**Claude Code (default)**

- **Windows** -- in PowerShell: `irm https://claude.ai/install.ps1 | iex`
- **macOS / Ubuntu (or Windows WSL)** -- in Terminal: `curl -fsSL https://claude.ai/install.sh | bash`

On **macOS / Ubuntu** the installer puts the `claude` binary in `~/.local/bin`, which isn't on your `PATH` by default -- add it once so the command works in every new terminal, then reload your shell and check:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
claude --version
```

Then run `claude` and sign in (your Claude subscription or an API key). Claude Code needs no Node.js -- the installer is self-contained.

**OpenAI Codex CLI**

```bash
npm install -g @openai/codex
codex           # sign in with your ChatGPT account or an OpenAI API key
```

> Codex installs through **npm**, which needs **Node.js**. If you don't have Node yet, install the LTS from [nodejs.org](https://nodejs.org) first -- or just use Claude Code, which doesn't need it.

**Something else**

Pick one from the table, then let an AI set it up for you. Open any chat LLM (or an agent you still have access to) and paste:

```text
I want to install and use <agent name> as my local coding agent on <my OS>.
Give me exact, copy-pasteable, beginner-friendly steps to:
1. install its harness (CLI or editor extension),
2. get access to a model -- which subscription or API key I need, where to get
   it, cheapest option first,
3. authenticate, and
4. verify it works with a small hello-world task.
```

> If any install command has changed since this was written, check the tool's official docs (for Claude Code: `docs.claude.com/claude-code`).

### A3) Clone your repository

Get the code onto your machine. First find the URL: on GitHub, open your repo, click the green **Code** button, and copy the **SSH** URL (if your key is set up) or the **HTTPS** URL. Then clone it -- let the agent do it (it checks your GitHub connection first) or do it by hand.

**With your AI agent (default)** -- start the agent in your home or projects folder and paste, replacing `<github_link>` with the URL you copied:

```text
Clone my repository and make sure Git is ready first:
1. Check git is installed, and that I can reach GitHub over SSH:
   run `ssh -T git@github.com`. If SSH isn't set up, tell me exactly how to fix
   it, or fall back to the HTTPS clone URL.
2. Clone <github_link> into my projects folder.
3. cd into it and list the top-level files so I can see it worked.
```

**By hand** -- run:

```bash
cd ~            # or wherever you keep projects, e.g. cd ~/projects
git clone git@github.com:<username>/<repo>.git      # HTTPS: git clone https://github.com/<username>/<repo>.git
cd <repo>
```

You now have the full project locally -- the same files that were on the server.

### A4) Open the project in VS Code and let the agent set it up

From here, leave the plain terminal behind and work in your **editor** -- you'll see the files, run the agent, and edit `.env` comfortably.

1. Open **VS Code** → **File → Open Folder…** → select the **`<repo>` folder you just cloned** (the one containing `CLAUDE.md`). Opening the *right* folder matters -- the agent reads the `CLAUDE.md` in the folder you open.
2. Open a terminal inside it: **Terminal → New Terminal** (it opens already in the project folder).
3. Start your agent there -- in the terminal, or as an editor extension:
   - **Claude Code (default):** run `claude` in the terminal, **or** install the **Claude Code** extension (Extensions view → search "Claude Code" → Install) for an in-editor panel with inline diffs.
   - **Codex:** run `codex` in the terminal, or install the **OpenAI Codex** extension.
   - **GitHub Copilot:** open the **Copilot Chat** panel (or install the **GitHub Copilot** extension) and switch it to **agent** mode.
   - **Something else:** open the Extensions view (`Ctrl+Shift+X`) and **search for your agent's name** -- most have a VS Code extension; install it and open its panel. If there's no extension, just run the agent's command in the VS Code terminal (the same command you used to start it above).
4. Paste this so the agent reads the repo and prepares your machine:

```text
Read this repository's README, CLAUDE.md, package manifests, and any docs on
running it. Then:
1. List every runtime and tool I need to run this app locally on <my OS>
   (e.g. Node.js and its version, Python, a database, any CLIs), and which
   ones I'm missing.
2. Install the missing ones using the standard installer for my OS, checking
   each is present first. Explain what each is for -- I'm learning.
3. If a tool cannot be installed without administrator rights or a manual
   download (this happens on Windows), do NOT get stuck: stop and give me a
   short, numbered tutorial -- what to download, what to click, and any command
   to run in an admin PowerShell -- so I can install it myself, then continue.
4. Install the project's own dependencies (e.g. npm install / pip install).
Do not start the app yet; stop after everything is installed and summarise the
versions.
```

Approve each step. This replaces a long manual checklist: the agent reads *your* project and installs exactly what *it* needs.

### A5) Set up the database -- and restore your data

On the course server the database ran as a **Docker** container, with **Sentry** watching for errors, **Traefik** for HTTPS, and backups. That's *production* machinery. **Running locally you need none of it** -- no Docker, no Traefik, no Sentry, no HTTPS. You need a small local database plus the data you exported in section 2.

Installing a database differs by operating system -- pick yours. You set the database up **now**, note the connection string it gives you, and drop that string into your `.env` two steps down (A7).

**Windows (default)** -- database installs sometimes need admin rights. Open a **new PowerShell as Administrator** (Start → type *PowerShell* → right-click → **Run as administrator**). It opens in a system folder, so first **change into your project folder** -- the same `<repo>` folder you opened in VS Code (e.g. `cd C:\Users\<you>\projects\<repo>`) -- then start your agent there and paste:

```text
Set up this app's database locally on Windows, the lightest way -- NO Docker,
Traefik, or Sentry. Prefer SQLite if the app supports it; otherwise install the
database it needs (e.g. PostgreSQL) with winget in this admin PowerShell
(e.g. winget install PostgreSQL.PostgreSQL), create the database, and run the
project's migrations. Then tell me the exact DATABASE_URL connection string I
should use -- I'll put it into my .env shortly. If you CANNOT install it
automatically, stop and give me a numbered manual checklist -- what to download,
what to click, and the exact commands -- so I can do it myself.
```

> **If the automatic install fails on Windows**, the agent stops and prints a numbered checklist (that's what the last line of the prompt asks it to do). Read that output and follow it step by step -- it tells you exactly what to download, click, and run. When you're done, tell the agent so it can finish creating the database and give you the `DATABASE_URL`.

**macOS** -- start your agent in the project and paste:

```text
Set up this app's database locally on macOS, the lightest way -- NO Docker,
Traefik, or Sentry. Prefer SQLite; otherwise install via Homebrew
(e.g. brew install postgresql@16 && brew services start postgresql@16), create
the database, and run the migrations. Then tell me the exact DATABASE_URL
connection string I should use -- I'll put it into my .env shortly. Explain what
you changed.
```

**Ubuntu** -- start your agent in the project and paste:

```text
Set up this app's database locally on Ubuntu, the lightest way -- NO Docker,
Traefik, or Sentry. Prefer SQLite; otherwise install via apt
(e.g. sudo apt install -y postgresql), start the service, create the database,
and run the migrations. Then tell me the exact DATABASE_URL connection string I
should use -- I'll put it into my .env shortly. Explain what you changed.
```

**Then, if you need your old data back**, restore the dump you downloaded in section 2 using the recovery notes that travelled with the repo. This is optional -- skip it if you're happy to start with an empty local database:

```text
Read assignment/database-recovery.md and import my exported data into the local
database you just set up, following those steps. The dump file is at <path to the
file I downloaded>. Verify the data is present afterwards.
```

> **Why it's fine to drop Docker/Sentry locally.** Docker/Traefik exist to run *many* services together and serve them on the public internet -- irrelevant on your laptop. Sentry reports errors from real users you don't have locally. Skipping them makes local runs faster and simpler; you add them back for a real deployment (Option B).

### A6) Optional: n8n and other extras

If your project used an **n8n** automation workflow (seminar 8), it's **not required** to run the core app locally -- treat it as a bonus. If you do want it, the quickest local n8n is:

```bash
npx n8n         # starts n8n at http://localhost:5678
```

Then re-import your workflow (export it from the course server's n8n first: *Workflow → Download*). If your app calls n8n, note this local URL (`http://localhost:5678`) -- you'll point the app at it in your `.env` in the next step. The same "optional for local" logic applies to a RAG service or an MCP server from later seminars -- run them only if you're actively working on them.

### A7) Create your `.env`

Your app reads its settings and secrets from a file called `.env` -- API keys, the database connection string, which port to run on. It is **never committed** to Git (it holds secrets), so it wasn't in your clone. You create it now -- with the database (A5) and n8n (A6) already running, you can point straight at them.

**A quick primer (worth reading once).** An *environment variable* is a setting the app reads at startup instead of hard-coding it. The same app runs in different **environments** -- the course server (*production*) and now your laptop (*local/development*) -- and some values must differ:

- **Secrets / API keys** (e.g. `OPENAI_API_KEY`): usually the **same** -- reuse them from the server.
- **URLs and hosts**: **different** -- on the server `DATABASE_URL` pointed at the production database and the app served your public domain; locally they point at your local database and `http://localhost`.
- **Environment flag** (e.g. `NODE_ENV`): `production` on the server, `development` locally.

Best practice: every environment keeps its **own** `.env`, and secrets never enter Git -- only `.env.example` (with blank values) is committed as a template. In practice, for this course you'll mostly **copy the server's values** and let the agent switch the few URLs to local ones -- that's the easiest path, and now you know *why* it works.

**Step 1 -- create the file.** In VS Code's **Explorer** (the file tree on the left; open it with `Ctrl+Shift+E`), right-click on the empty space below your project's files and choose **New File…**. Type `.env` as the name and press Enter -- an empty file opens in the editor. (If your repo has a `.env.example`, open it too: it lists every key your app expects.)

**Step 2 -- copy the server's values in.** Open the server's `.env` (in your Remote-SSH window, or run `cat ~/<repo>/.env` on the server), copy its contents, and paste them into your new local `.env`.

**Step 3 -- let the agent localise it.** Hand the agent the local values you now have (the `DATABASE_URL` from A5, and your local n8n URL from A6 if you set it up) and let it rewrite the file for development -- and where a value is something only you can obtain, ask it for a how-to:

```text
Here is my .env, filled with the values I copied from the course server. Localise
it for development on my machine:
1. For every variable, tell me in plain language what it's for.
2. Switch anything that must change locally: set DATABASE_URL to my local database
   -- <paste the DATABASE_URL the database step gave you> -- point any public
   URL/host at http://localhost with the right port, set the environment to
   development, and if I use n8n, set its URL to http://localhost:5678.
3. For any value I must obtain myself (a fresh API key, an OAuth secret), do NOT
   guess it -- give me a short, numbered tutorial on where to get it and where to
   paste it.
```

> **Never commit `.env`.** It stays out of Git (it should already be in `.gitignore`). Only `.env.example`, with empty values, belongs in the repo.

### A8) Build and run it

With dependencies, the database, and `.env` ready, start the app. Most real projects have **more than one part that must run at the same time** -- typically a **frontend** and a **backend**, sometimes a worker too -- and each needs its **own terminal**, left open while it runs. Ask the agent to map that out and give you the commands:

```text
This project may have several parts that each run as their own process (for
example a frontend and a backend). Read the README and CLAUDE.md, then:
1. Tell me how many separate processes I need to run at the same time, and what
   each one is (frontend, backend, worker, ...).
2. For each, give me the exact commands to build (if needed) and to start it in
   development, and which folder to run it in.
3. Tell me which URL to open in my browser once everything is running.
```

You run each part in its **own** VS Code terminal, side by side, so they all keep running. Open the first with **Terminal → New Terminal**; open more the same way (or click the **split terminal** icon), and switch between them in the list on the right of the terminal panel. Start the backend in one terminal and the frontend in another, then open the URL the agent gives you (often `http://localhost:3000` or similar) -- your project is now running on your own machine.

> **If it doesn't start, feed the exact error back to the agent.** It will diagnose and fix. Most first-run failures are a missing dependency, an unset `.env` value, or the database not running -- all quick fixes.

### A9) Your everyday development loop

You're set up. From now on the loop is simple: describe a change to the agent, review the diff, approve it, run the app, and -- **often** -- save your work to GitHub with a commit and a push. There are three ways to do that last part; pick whichever fits how you work.

**With your AI agent (default)** -- just ask it ("commit and push what we changed"). Better still, make it automatic: add a short rule to your project's `CLAUDE.md` (or `AGENTS.md`, which other agents read) so every agent commits and syncs whenever it finishes a piece of work. Paste this into that file:

```text
## Version control
After you finish a piece of work and it runs, save it to GitHub without being
asked:
1. Stage the changed files (never .env or other secrets).
2. Commit with a clear message (feat: / fix: / docs: / chore:).
3. Run git fetch, then git pull --rebase to take in any remote changes.
4. Run git push.
Treat this as part of "done".
```

**In VS Code (Source Control panel)** -- click the **Source Control** icon in the left sidebar (the branch-like icon, `Ctrl+Shift+G`). It lists your changed files: type a commit message in the box at the top, click **Commit** (it stages and commits), then click **Sync Changes** (the circular arrows) to pull and push in one go.

**In the terminal (by hand)** -- run:

```bash
git add -A && git commit -m "feat: describe what changed" && git push
```

> Pushing regularly keeps GitHub as your single source of truth, so a local change is one `git push` away from any server. This is where most future work will happen.

---

## Option B -- your own server and domain

The goal: your app back online -- this time on a server *you* own, at a domain *you* own, over HTTPS. The heavy lifting (installing the toolchain, deploying with Docker + Traefik) is exactly what you already did in seminar 3, so most of Option B is *getting a server and a domain*; the deployment itself points you back at seminar 3.

### B1) Find a VPS: check your institution first

Before paying for anything, check whether your **university or employer already offers virtual servers** -- many do, for free, to students and staff.

- Open a **helpdesk / IT ticket** asking for a **VPS (virtual private server)** or a small VM for a personal project.
- Ask for these specs (they mirror your course box): **Ubuntu 24.04 LTS**, **2 vCPU**, **4 GB RAM**, **~40 GB SSD**, a **public IPv4 address**, and **root/sudo access**.
- Ask whether they can also provide or route a **domain or subdomain** to it -- some institutions will.

If you get one, skip to **B4** (domain) -- or **B6** if they gave you a hostname too.

### B2) No institutional VPS? Create one on Hetzner

For this course we use **[Hetzner Cloud](https://www.hetzner.com/cloud)** -- cheap, reliable, EU-based. Other providers work just as well; compare and pick what suits you:

| Provider | Link | Notes |
|---|---|---|
| **Hetzner** (recommended) | [hetzner.com/cloud](https://www.hetzner.com/cloud) | affordable; a 2 vCPU / 4 GB tier; EU + US regions |
| DigitalOcean | [digitalocean.com](https://www.digitalocean.com) | polished UI, lots of tutorials |
| Vultr | [vultr.com](https://www.vultr.com) | many regions |
| Linode (Akamai) | [linode.com](https://www.linode.com) | long-established |
| OVHcloud | [ovhcloud.com](https://www.ovhcloud.com) | EU provider |
| Contabo | [contabo.com](https://contabo.com) | cheap, generous RAM |
| AWS Lightsail | [aws.amazon.com/lightsail](https://aws.amazon.com/lightsail) | fixed-price entry to AWS |

Create the server on Hetzner:

1. Sign up at [hetzner.com/cloud](https://www.hetzner.com/cloud) and open the **Cloud Console** ([console.hetzner.cloud](https://console.hetzner.cloud)).
2. **New Project** → name it (e.g. `dayvoice`) → **Add Server**.
3. Choose a **Location** near your users; **Image: Ubuntu 24.04**; **Type:** a shared-vCPU plan like **CX22** (2 vCPU / 4 GB) is plenty to start.
4. Under **SSH keys**, add your **public key** (`~/.ssh/id_ed25519.pub` from seminar 1) so you can log in without a password.
5. **Create & Buy now.** After a few seconds you get a **public IPv4 address** -- note it; it's your server's address for everything below.

> **Make sure the OS is Ubuntu.** The whole course toolchain and seminar 3 assume **Ubuntu (24.04 LTS)**. Pick the Ubuntu image, not Debian/CentOS/other, so the commands match.

### B3) Optional shortcut: restore the course snapshot

Your configured course box (toolchain, Docker, Traefik, your deployed app) can be handed to you as a **snapshot/image** so you don't rebuild it from scratch. If you'd like that, email **aibridge@pef.czu.cz** from your student address, with your name and subdomain, and ask for your server's snapshot or backup to be exported/transferred to your own server. They'll tell you what's possible and how to import it (typically: they provide an image you boot your new server from, then you only re-point the domain).

If you take this shortcut, once the snapshot is running you can jump to **B4/B5** (domain + DNS) and skip most of seminar 3 -- the software is already there; you mainly swap `<surname>.aibr.cz` for your own domain in the Traefik/app config.

### B4) Buy a domain

A domain is your app's address (e.g. `dayvoice.app`). You rent it yearly from a **registrar**. Any of these work:

| Registrar | Link | Notes |
|---|---|---|
| Cloudflare Registrar | [cloudflare.com/products/registrar](https://www.cloudflare.com/products/registrar/) | at-cost pricing (no markup); needs a free Cloudflare account |
| Namecheap | [namecheap.com](https://www.namecheap.com) | cheap, simple, beginner-friendly |
| Porkbun | [porkbun.com](https://porkbun.com) | cheap, good UX |

Steps: search for a name, pick an available one (a `.com`, `.app`, or a country domain is fine; ~10-15 €/yr), add it to the cart, and pay. You now have a domain and a **DNS control panel** for it in the registrar's dashboard.

> **In your own country there may be a local registrar** that's cheaper or better for your national domain (for a `.de`, `.fr`, `.pl`, `.cz`, … address). A quick search for "domain registrar &lt;your country&gt;" will turn it up; the international registrars above work everywhere too.

### B5) Point DNS at your server (and add subdomains)

DNS is the system that maps a domain **name** to a server's **IP address**, so that typing your domain reaches your box. Throughout B5-B6 we write your domain as `<bought-domain>` -- picture it as `aibr.cz` and substitute the one you bought in B4.

**Find your DNS panel first.** DNS records are edited in your **registrar's** dashboard (where you bought the domain in B4), not on the server. Log in there, open your domain, and look for a section called **DNS**, **DNS records**, **DNS management**, or **Nameservers → Manage DNS**. That's where you add the records below. (If the site offers to "park" the domain or build a website for you, ignore that -- you only want the raw DNS records.)

Add these records, all pointing at the **IPv4 address** of your server from B2:

| Type | Name/Host | Value | Meaning |
|---|---|---|---|
| `A` | `@` | your server IP | the root domain (`<bought-domain>`) |
| `A` | `www` | your server IP | `www.<bought-domain>` |
| `A` | `*` | your server IP | **any** subdomain (`anything.<bought-domain>`) |

(`@` usually means "the domain itself" in a DNS panel; a few registrars want that field left blank instead. `*` is a wildcard that matches every subdomain.)

The wildcard `*` record is the trick that makes this like your course setup: **one server, many apps on subdomains.** Because Traefik routes by hostname, you can serve several apps from the same box just by choosing subdomains -- for example:

- `dayvoice.<bought-domain>` -- your main app
- `n8n.<bought-domain>` -- your automation workflows
- `api.<bought-domain>` -- your backend API

All three are `A` records (or covered by the `*` wildcard) pointing at the same IP; Traefik sends each hostname to the right container.

**Check the domain now points at your server.** DNS changes take a little while to spread across the internet (to *propagate*) -- usually minutes, sometimes an hour or two. Verify with the `ping` command:

1. Open a terminal (Windows: **PowerShell**; macOS / Ubuntu: **Terminal**).
2. Run `ping` against one of your names (replace `<bought-domain>`):

```bash
ping dayvoice.<bought-domain>
```

3. Read the output. The first lines show the **IP address** the name resolved to (in brackets, or next to the host name). If that IP is your server's IPv4 from B2, DNS is working -- stop it with `Ctrl+C` (on Windows it sends four pings and stops by itself). If instead you see *"could not find host"*, *"unknown host"*, or *"Name or service not known"*, the records haven't propagated yet -- wait a few minutes and try again.

> **Make future changes faster:** set a low **TTL** (e.g. 300 seconds) on the records. You can also watch propagation worldwide with an online "DNS checker" (search that term).

### B6) Set up the server and deploy -- follow seminar 3

From here, a fresh Ubuntu VPS with your domain pointing at it is **exactly the starting point of [seminar 3](seminar_3.html)** -- so follow that seminar to connect, install the toolchain, and deploy. Do the whole thing again, with these differences:

- **Your repo is already built, not empty.** In seminar 3 you cloned an empty skeleton; now you clone your *finished* app from GitHub. So you don't create a new repo -- you `git clone` the existing one and it comes with all its code.
- **Use the repo's own docs to run it.** Your project now has a `README` and `CLAUDE.md` describing how to build, configure, and run it on a server (you wrote them across the course). Point your agent at them: *"Read the README and CLAUDE.md and deploy this app on this server following its documented steps."*
- **Restore your data.** Bring the dump you downloaded in section 2 onto the server (drag it into the VS Code Remote-SSH Explorer, or `scp` it up), then: *"Read assignment/database-recovery.md and import my data into the app's database on this server, following those steps."*
- **The domain is yours, not `<surname>.aibr.cz`.** Everywhere seminar 3 (and your Traefik/app config) used the course subdomain, use **your own domain** from B4 instead. Update the domain in your deployment config and in `.env`, and let Traefik obtain HTTPS certificates for it via Let's Encrypt.
- **Your SSH key is already on the box.** You added it when you created the server (B2), so you can connect straight away -- no administrator step.

Work through seminar 3's sections on your new server: connect from VS Code over Remote-SSH, install your agent, write the server-admin `CLAUDE.md`, install Git/Node/Python/Docker, clone your repo, and deploy with Docker + Traefik. When Traefik has a certificate for your domain, open `https://dayvoice.<bought-domain>` -- your project is live on infrastructure you own.

---

## Checkpoint

You've made your project independent of the course. You're done when **at least one** of these is true:

- [ ] **Local:** the app runs at `http://localhost:...` on your computer, you can open the repo in VS Code and drive your agent (terminal or extension), and GitHub holds your latest code.
- [ ] **Own server:** the app is live over HTTPS at your own domain, on a VPS you control (institutional, Hetzner, or another provider), with DNS pointing at it.
- [ ] Everything from the course server is safe on GitHub, and your data is exported (with `assignment/database-recovery.md` describing how to restore it).

> **That's the course.** You went from an empty server to a deployed, documented, on-brand product -- and now it lives somewhere permanent, under your control. Keep building.
>
> **Stuck on any of this?** Don't hesitate to reach out at **aibridge@pef.czu.cz** -- we're always glad to hear from our students and happy to help you get unstuck.
