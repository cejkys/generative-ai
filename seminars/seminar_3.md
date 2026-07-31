# III. Your development server, driven by Claude Code

This seminar turns an empty virtual private server (VPS -- your own Linux machine in a datacenter) into an AI-managed development environment. You connect to it from VS Code, install **Claude Code** (Anthropic's terminal coding agent), and use it to set the server up. By the end your project repository is on the server, your `project-brief.md` from seminar 2 is in it, and you have pushed your first commit.

> Prerequisites:
> - [Seminar 1](seminar_1.md) and [Seminar 2](seminar_2.md) finished. In particular: the **Remote - SSH** VS Code extension installed, and your **public SSH key** already pasted into the shared course spreadsheet (seminar 1, step 3d).
> - A **VPS assigned to you.** Once your public key was in the spreadsheet, the administrator created your server. Its **IP address** and your **`<surname>.aibr.cz` subdomain** are filled in on your row of the same [course spreadsheet](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw).
> - Your **`project-brief.md`** from seminar 2, saved on your computer.
> - A **Claude account** with Claude Code access -- a Pro/Max subscription or Anthropic API credits.

By the end you will have:

- **VS Code connected to your server** over Remote-SSH.
- The system updated and **Claude Code installed and authenticated** on the server.
- A **server-admin `CLAUDE.md`** in your home directory that makes Claude Code an autonomous root administrator of the machine.
- **Node.js, Python, Git, and Docker** installed on the server by the agent.
- Your **GitHub repository cloned** to the server with **`project-brief.md`** committed.
- A **development `CLAUDE.md`** in the repository that steers test-driven, linted development of your app.
- Your **first commit pushed** to GitHub.

---

## 1) What you are building on

Each of you gets a dedicated VPS running **Ubuntu 24.04 LTS**. Over the coming seminars it will grow into a real deployment: a **frontend + backend web app** talking to third-party APIs, a **database**, an **n8n** automation workflow, a **RAG** service and an **MCP** server -- every piece a **Docker container** on a shared **Traefik** network, reachable over HTTPS at your `<surname>.aibr.cz` subdomain.

In this seminar nothing is built yet. You prepare the ground: connect, install tooling, and get your project skeleton onto the server.

> We work directly on the server as the **root** user. That is deliberately simplified for the course -- on a real production server you would create an unprivileged user, disable root login, and deploy through CI/CD rather than editing on the box. Here it keeps the focus on learning.

---

## 2) Connect to the server from VS Code

We edit and run everything on the server through VS Code's **Remote - SSH**, so your VS Code windows, terminal, and files all live on the VPS.

1. Find your server's **IP address** on your row of the [course spreadsheet](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw).
2. In VS Code press `F1` (or `Ctrl+Shift+P` / `Cmd+Shift+P`) and run **Remote-SSH: Connect to Host…**.
3. Choose **+ Add New SSH Host…** and enter the connection string, then pick your user SSH config file (`~/.ssh/config`) when asked:

```
ssh root@<IP_ADDRESS>
```

4. Run **Remote-SSH: Connect to Host…** again and select the host you just added. A new VS Code window opens and installs its server component on the VPS the first time (this takes a few seconds). Choose **Linux** if asked about the platform.

You log in with the SSH key you created in seminar 1 -- the administrator authorised it when they created your server, so no password is needed.

> Prefer a plain terminal? The same connection is just `ssh root@<IP_ADDRESS>` in your local terminal or PowerShell. We use VS Code Remote-SSH because it also lets you edit files and drag-and-drop from your computer to the server.

Once connected, open a terminal on the server with **Terminal → New Terminal**, and open your home folder with **File → Open Folder…** → `/root`. Verify you are really on the server:

```bash
whoami      # -> root
hostname    # -> your subdomain
```

---

## 3) Update the system

Bring the base system up to date. As root there is no `sudo`:

```bash
apt update && apt upgrade -y
```

---

## 4) Install Claude Code

**Claude Code** is Anthropic's coding agent that runs in the terminal: you describe a task in natural language and it reads files, runs commands, and edits code on the server -- asking permission before anything risky. We install it with the official native installer (no Node.js required, which is convenient because Node is not installed yet):

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

The installer places the `claude` binary in `~/.local/bin`. That folder is not on your `PATH` by default, so add it **permanently** -- this line makes the `claude` command work in every new shell you open. Then reload your shell and check:

```bash
echo 'export PATH="$HOME/.local/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
claude --version
```

> If you already have Node.js somewhere, `npm install -g @anthropic-ai/claude-code` works too. On this fresh server the native installer is the simpler path.

### Authenticate

Start Claude Code and log in:

```bash
claude
```

On first run it prompts you to authenticate. Choose your login method (Claude subscription or API key) and follow the on-screen instructions -- it prints a URL you open in your local browser to authorise the server, then paste the code back. You can re-run authentication any time with the `/login` command inside Claude Code.

---

## 5) A short manual: how to drive Claude Code

Claude Code is an interactive prompt. You type what you want in plain English; it proposes actions and waits for your approval. A few things to know before you point it at your server.

**Starting and stopping**

- `claude` -- start it **in the folder you want it to work in**; it reads that folder (and its parents) for context.
- `claude -c` -- continue the most recent session; `claude -r` -- pick an earlier session from a list.
- `Esc` -- interrupt Claude while it is thinking or running, without quitting.
- `Ctrl+D`, or `/exit` -- quit.

**Everyday slash commands** (type `/` to see the list):

| Command | What it does |
|---|---|
| `/help` | List commands and shortcuts. |
| `/login` | Switch account or re-authenticate. |
| `/logout` | Sign out of your Anthropic account on this machine. |
| `/status` | Show the current setup: version, account, model, and connectivity. |
| `/model` | Switch the Claude model. |
| `/clear` | Clear the conversation and free up context. |
| `/compact` | Summarise the conversation to free up context while keeping the gist. |
| `/context` | Show what is filling the context window. |
| `/permissions` | View and edit the allow / ask / deny rules for tools. |
| `/btw` | Ask a quick side question without derailing the current task. |
| `/init` | Scan the current project and generate a starter `CLAUDE.md`. |
| `/config` | Open settings (theme, permissions, auto-update channel, etc.). |

**Permission modes** -- press `Shift+Tab` to cycle between them (the status bar shows the current one):

- **Manual** (default) -- Claude reads freely but asks before every file edit or command. Safest; use it while you are learning what it does.
- **Accept edits** -- it applies file edits without asking (still asks before shell commands).
- **Plan** -- it only researches and proposes a plan, changing nothing until you approve. Good for big or risky tasks.

**Approving actions**

- When Claude wants to edit a file or run a command, it shows the diff or the command and offers **Yes** (allow once), **Yes, and don't ask again** (allow similar actions), or **No** (reject -- then tell it why).
- Read what it is about to run before approving -- especially anything that deletes files or restarts services.

**Giving it good context**

- Reference a file with `@`, e.g. `@project-brief.md`, to pull it into the conversation.
- **`CLAUDE.md`** is a plain Markdown file Claude Code loads automatically from the folder you start in (and its parent folders). It is the agent's standing instructions and memory -- what the machine is, how the project is built, what rules to follow. You will create two of them below: one for administering the server, one for developing the app.

---

## 6) Create a server-admin `CLAUDE.md`

First give the agent a brief that makes it a competent, autonomous administrator of *this* server, aware of its own hardware and the architecture it will eventually run.

Run Claude Code in your home directory:

```bash
cd ~
claude
```

Paste this prompt. It tells the agent to inspect the machine and write the file itself:

```text
You are the administrator of this Ubuntu virtual private server. Create a file
named CLAUDE.md in the current directory (my home directory) that will be your
standing context every time I run you here.

First, inspect the machine and record the real values -- do not guess:
- OS and version:            cat /etc/os-release ; uname -a
- CPU (model and cores):     lscpu ; nproc
- Memory:                    free -h
- Disk:                      df -h /
- Hostname and public IP:    hostnamectl ; hostname -I

Then write CLAUDE.md with these sections:

## Role
You are an autonomous root administrator of this development server. You may
install packages, configure services, and manage Docker without asking for
each routine step -- but you STOP and ask before anything destructive or
irreversible (deleting data, wiping volumes, restarting or removing running
services, changing firewall or SSH access).

## Hardware and system
(fill in the real values you detected above)

## What this server is for
A development and deployment box. Over time it will run a web application as a
set of Docker containers on a shared Traefik network:
- frontend + backend app calling various third-party APIs
- a database
- an n8n workflow that interacts with the app
- a RAG service and an MCP server
All services sit behind Traefik (reverse proxy, automatic HTTPS via Let's
Encrypt) and are reachable at <surname>.aibr.cz. Use `docker compose` (not the
old `docker-compose`). Prefer official apt repositories over snap.

## Installed tools
(start empty; append here whenever you install something new, with versions)

## Deployed applications
(start empty; append name, path, subdomain, and ports when something is deployed)

## Working rules
1. Explain what you are doing and why -- I am learning.
2. Ask before destructive or irreversible operations.
3. After installing a tool or deploying an app, update the relevant section here.
4. Never print the contents of .env or other secret files.
5. Back up a config file before editing it, and verify services still run
   afterwards (docker ps, curl, logs).
6. When something breaks, check logs first (docker logs, journalctl) before
   proposing a fix.

Keep it concise. After writing the file, show me the result.
```

> This `CLAUDE.md` is living documentation. Because the agent updates it after every install or deployment, it stays an accurate description of your server -- and Claude Code reloads it automatically each time you start in this folder.

---

## 7) Install the toolchain with the agent

Now use the same session to install everything the project will need. Paste this prompt:

```text
Install the core development toolchain on this server, checking whether each is
already present first. Prefer official apt repositories over snap. After each
one, verify it and update the "Installed tools" section of ~/CLAUDE.md with the
version.

1. Git -- install if missing (git --version).
2. Node.js -- the current LTS, with npm (node -v, npm -v). Use a method that
   gives a recent LTS, not the old default apt package.
3. Python 3 -- with pip and venv support (python3 --version, pip3 --version).
4. Docker -- install Docker Engine and the Docker Compose plugin from Docker's
   official repository (NOT snap). Enable the service so it starts on boot
   (systemctl enable docker). Verify with `docker --version` and
   `docker compose version`.

Report a short summary of what was installed and each version. Do not start any
containers yet.
```

Let it work through the steps, approving each action. When it finishes, sanity-check yourself:

```bash
git --version
node -v && npm -v
python3 --version
docker --version && docker compose version
```

---

## 8) Give the server your SSH key

The server needs to authenticate to GitHub as you when it clones and pushes. Rather than create a second key, copy the **private key you already made in seminar 1** -- the one already registered with GitHub -- from your computer up to the server. You run the copy command **on your own computer** (a local terminal, *not* the server terminal), using your server's IP from the [course spreadsheet](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw).

First, **on the server**, make sure the `.ssh` folder exists:

```bash
mkdir -p ~/.ssh && chmod 700 ~/.ssh
```

Then, **from your own computer**, copy the private key up to the server. Use the command for your operating system and replace `<IP_ADDRESS>` with your server's IP.

**Windows** -- in PowerShell:

```powershell
scp "$env:USERPROFILE\.ssh\id_ed25519" root@<IP_ADDRESS>:.ssh/id_ed25519
```

**macOS / Ubuntu** -- in the Terminal:

```bash
scp ~/.ssh/id_ed25519 root@<IP_ADDRESS>:.ssh/id_ed25519
```

Back **on the server**, lock down the key's permissions and test the GitHub connection:

```bash
chmod 600 ~/.ssh/id_ed25519
ssh -T git@github.com
```

You should see a *"Hi &lt;username&gt;! You've successfully authenticated…"* message -- the same key you set up in seminar 1, now working from the server too.

> We reuse your personal key so you can develop directly on the box during the course. On a real project you would **not** copy a private key onto a server -- you would use a dedicated deploy key or a CI/CD pipeline with its own credentials. If your key has a passphrase, load it once per session with `eval "$(ssh-agent -s)" && ssh-add ~/.ssh/id_ed25519`.

---

## 9) Create the repository and clone it

1. On GitHub, create a new **empty** repository for your app: [github.com/new](https://github.com/new). Give it a name; do not add a README, `.gitignore`, or licence (keep it empty so the clone is clean).
2. On the server, clone it into your home directory and move into it:

```bash
cd ~
git clone git@github.com:<username>/<repo>.git
cd <repo>
```

3. Set your Git identity on the server (used on every commit here):

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### Add your `project-brief.md`

Bring the brief from seminar 2 into the repository. With VS Code connected over Remote-SSH, the easiest way is to **drag `project-brief.md` from your computer into the repository folder** in the VS Code Explorer. Alternatively, create the file on the server and paste its contents:

```bash
code project-brief.md   # opens an empty file in VS Code; paste, then save
```

Confirm it is there:

```bash
ls project-brief.md
```

---

## 10) Create the development `CLAUDE.md`

The home-directory `CLAUDE.md` governs the *server*. This one governs the *project* -- how the app is built. Start Claude Code inside the repository so it reads and writes the project's own context:

```bash
claude
```

Paste this prompt. It asks the agent to read your brief and adopt its recommended stack, then write a `CLAUDE.md` of engineering best practices:

```text
Read @project-brief.md carefully -- it describes this application: its purpose,
users, features, the recommended tech stack, and the intended solution.

Create a CLAUDE.md in this repository (the project root) that will be your
standing instructions whenever we develop this app. Base every choice on the
brief; where the brief is silent, pick sensible, widely-used defaults and mark
them as assumptions. Include:

## Project
A one-paragraph summary of what we are building and for whom, distilled from the
brief.

## Tech stack
The concrete frontend and backend stack, database, and key libraries the brief
recommends. State exact tools (framework, language, package manager, test
runner, linter/formatter).

## Repository structure
Plan a clean layout: a frontend/ app and a backend/ app, each self-contained.
Describe where code, tests, and config live.

## How we work (engineering rules)
1. Test-driven: write or update a failing test first, then the code to pass it.
   Keep tests fast and close to the code.
2. Every change keeps the linter and formatter clean and the type checker (if
   any) green before it is committed.
3. Small, focused commits with clear messages (Conventional Commits style:
   feat:, fix:, chore:, test:, docs:).
4. Never commit secrets. Keep a .env.example with empty values and .env in
   .gitignore.
5. Prefer readable, conventional code over clever code; match existing patterns.
6. Explain non-obvious decisions in the commit or in comments -- I am learning.

## Commands
The exact commands to install, run in dev, test, and lint each app (fill these
in as the stack is set up).

## Definition of done
A change is done when: tests pass, lint/format/type-check are clean, the app
runs, and CLAUDE.md is updated if the workflow changed.

Keep it concise and practical. After writing the file, show it to me.
```

> Claude Code now has two layers of context on this server: `~/CLAUDE.md` for administering the machine, and `~/<repo>/CLAUDE.md` for building the app. When you start Claude inside the repository, the project file is what steers development.

---

## 11) First commit and push

Commit the brief and both files that belong in the repo, then push. You can ask the agent to do it, or run it yourself:

```bash
git add project-brief.md CLAUDE.md
git commit -m "chore: add project brief and development guidelines"
git push -u origin main
```

> If `git push` reports the branch is `master` rather than `main`, use that name instead -- match whatever `git status` shows.

---

## 12) Checkpoint

You are ready for the next seminar when:

- [ ] VS Code is connected to your server over Remote-SSH and its terminal runs on the VPS.
- [ ] `claude --version` works and you have authenticated.
- [ ] `~/CLAUDE.md` describes the server, its real hardware, and the target architecture.
- [ ] `git`, `node`/`npm`, `python3`, and `docker` all report a version.
- [ ] Your repository is cloned into your home directory and contains `project-brief.md`.
- [ ] `CLAUDE.md` with development best practices exists in the repository.
- [ ] Your first commit is pushed to GitHub.

In the next seminar you point Claude Code at this repository and start building the app for real.
