# X. MCP servers: giving agents tools -- and turning your app into one

Throughout the course your app has *used* AI. MCP flips that around. **MCP** (*Model Context Protocol*) is an open standard from Anthropic that lets AI agents connect to external tools and data through small **servers**. In this seminar you work both sides of that boundary: first you let **Claude Code** decide which existing MCP servers would help you build *this* project and install them; then you build **your own MCP server** that exposes your app's operations, so any AI agent -- Claude Code, Claude Desktop, Cursor -- can operate your app as if it knew it from the inside.

> Prerequisites:
> - Your app from the earlier seminars, deployed at `https://<surname>.aibr.cz` with a backend API ([seminar 6](seminar_6.md); RAG from [seminar 9](seminar_9.md) is a bonus, not required).
> - **Claude Code installed and authenticated** ([seminar 3](seminar_3.md)), working in your repository (locally or over Remote-SSH).
> - Your project's **`CLAUDE.md` files** (root, `backend/`, `frontend/`) -- they drive step 1.

By the end you will have:

- A few **third-party MCP servers** chosen *for this project* and registered in Claude Code, and a clear idea of what each adds and its risk.
- Your **own MCP server** exposing your app's tools (list / search / create / ...), designed from an analysis of your project and brief.
- (Optional) That server **deployed at `mcp.<surname>.aibr.cz`** behind Traefik so any agent, anywhere, can use it -- protected by a token.
- Updated **`CLAUDE.md`** files.

---

## 1) Quick check

Connect to your repository (locally or on the server over Remote-SSH) and confirm the ground is in place:

```bash
cd ~/<repo>
claude --version
claude mcp list       # MCP servers currently registered (may be empty -- fine)
docker ps             # traefik + your app running (for the optional deploy step)
```

> If Claude Code is missing, finish [seminar 3](seminar_3.md). If the app is not deployed, you can still do steps 1 and 2 against the app running in dev; only the optional remote-deploy step needs Traefik.

---

## 2) What MCP is

**MCP** standardises how an AI app connects to outside tools and data, the way USB standardises plugging in devices. Three roles:

- **Host** -- the AI app running the model (Claude Code, Claude Desktop, Cursor).
- **Client** -- the connector inside the host, one per server.
- **Server** -- a small program you (or someone else) writes that exposes capabilities.

A server can offer three kinds of primitive:

- **Tools** -- functions the model can call (`search_products`, `create_order`). *Model-controlled* -- the agent decides when to use them.
- **Resources** -- read-only data the host can load (a file, a record). *App-controlled.*
- **Prompts** -- reusable prompt templates the user can invoke. *User-controlled.*

**Transports:** a **local** server speaks **stdio** (the host launches it as a subprocess); a **remote** server speaks **Streamable HTTP** over the network.

Where MCP sits next to the tools you already built:

| Approach | Who triggers it | When it runs |
|---|---|---|
| **Smart feature** (seminar 6) | your app's own code | when a user uses that feature |
| **n8n workflow** (seminar 8) | a trigger (cron, webhook, form) | reactively, by fixed rules |
| **MCP server** | an AI agent | only when the agent decides it needs the tool |

> The key idea: an MCP server does nothing on its own. It hands an agent new abilities, and the **agent** chooses when to use them.

---

## 3) The two directions

MCP is a two-way street, and this seminar walks both:

- **Consume** (step 1): add existing MCP servers to Claude Code so it gains abilities while you build -- fetching live docs, querying a database, browsing, checking an issue tracker.
- **Produce** (step 2): expose *your* app as an MCP server, so any agent can operate it. This is the real power -- your project's functions and data become tools an agent anywhere can call.

---

## 4) Step 1 -- let Claude Code choose the MCP servers that fit this project

Instead of picking servers blindly, have Claude Code read your `CLAUDE.md` files -- which already describe your stack, database, deployment, and how you work -- and recommend the servers that genuinely help *this* project, then install and explain them.

First, the commands Claude Code uses to manage MCP servers (so you can follow along or redo by hand):

```bash
claude mcp list                                    # what's registered
claude mcp add <name> -- <command> [args...]       # a local (stdio) server
claude mcp add --transport http <name> <url>       # a remote HTTP server
claude mcp get <name>                              # details of one server
claude mcp remove <name>                           # remove one
```

Servers are registered at a **scope**: `--scope local` (just you, this project -- the default), `--scope project` (written to a checked-in `.mcp.json`, shared with teammates), or `--scope user` (all your projects). Inside a Claude Code session, the `/mcp` command lists connected servers, shows their tools, and lets you authenticate remote ones.

Now the prompt. In Claude Code, in your repository:

```text
Read my CLAUDE.md, backend/CLAUDE.md, and frontend/CLAUDE.md to understand this
project -- its stack, database, deployment, and how I work. Then recommend the
MCP servers that would genuinely help ME BUILD AND OPERATE THIS SPECIFIC project
in Claude Code. Do not suggest generic popular servers that do not fit.

For each candidate, BEFORE installing anything, tell me:
- What it is, and which concrete task in THIS project it speeds up.
- What data and permissions it gets, and the risk: does it see my code? my DB?
  call the network? need an API key or browser OAuth?
- Whether it runs locally (stdio, no account) or needs a remote service / key.

Prefer servers that install cleanly with no paid key and no OAuth. Then, for the
ones I approve, register them in Claude Code at the right scope (project-scoped
.mcp.json only if it is safe to share; otherwise local) with `claude mcp add`,
and verify each connects. Do NOT add anything needing a secret without asking me
first and reading the secret from my .env -- never hardcode it.

Finally, summarise what you installed, what each one now lets you do that you
could not before, and how to remove any of them.
```

When it finishes, run `/mcp` to see the connected servers and their tools. Then actually use one -- ask Claude Code to do a task that needs a new server -- and watch it call the tool.

> **Third-party MCP servers are a supply chain.** A server is like an npm package with a network connection and access to what you send it: it can read your data and run code. Before adding one you did not write, open its source, check the publisher and download count, and prefer well-known servers. Registries have already seen malicious-package campaigns (typosquatting, key exfiltration). Claude Code asks you to **trust** a project's `.mcp.json` the first time -- do not rubber-stamp it. Start with read-only, keyless servers.

---

## 5) Step 2 -- design your app's MCP server first

Now the real thing: an MCP server that exposes *your* app, so any agent can operate it. What should it expose? Your `project-brief.md` may hint (it included an MCP verdict and feature ideas back in [seminar 2](seminar_2.md)), but let the agent analyse the *actual* project -- the backend endpoints and the data model -- and propose a tool set. **Design before code.**

In Claude Code, in your repository:

```text
I want to expose THIS app as an MCP server so any AI agent (Claude Code, Claude
Desktop, Cursor, ...) can operate it through tools. Before writing any code,
analyse the project and propose the design.

1. Read project-brief.md, the backend API (routes / controllers), and the data
   model. List the operations this app actually supports.
2. Propose a set of MCP TOOLS that let an agent do the useful things a user can
   do. For each: a name, its input parameters, what it returns, and the backend
   endpoint (or query) it maps to. Separate READ tools (list / search / get) from
   WRITE tools (create / update / delete) and mark the write ones clearly.
3. Flag which tools are safe to expose freely and which are risky (destructive,
   costly, privacy-sensitive) and should require confirmation or be left out of
   the first version.
4. Say whether any read-only data is better exposed as an MCP RESOURCE than a
   tool.
5. Recommend how the server reaches the app: call the existing backend HTTP API
   with a service token (preferred -- decoupled) vs. talk to the database
   directly.

Give me the plan as a short table I can edit. Do NOT write code yet.
```

Skim the plan. Cut anything too powerful for a first version -- keep it **read-heavy plus one or two safe writes**. This table is the source of truth for the build.

---

## 6) Implement and register your MCP server

With the plan agreed, build it. In the same Claude Code session:

```text
Implement the MCP server we designed, in a new mcp/ directory in this repo.

- Use the official MCP SDK for my stack (TypeScript @modelcontextprotocol/sdk, or
  the official Python SDK). Check current docs (modelcontextprotocol.io) for the
  API and the exact package name; they change.
- Implement the approved tools. Each tool calls the app's existing backend API
  over HTTP using a service token read from the env (MCP_API_TOKEN and
  APP_BASE_URL in .env / .env.example) -- never hardcode secrets, and do not
  bypass the API to touch the DB unless we agreed to.
- Validate inputs, handle errors, and return clear messages. For any WRITE tool,
  require an explicit confirmation argument (e.g. confirm=true) so an agent cannot
  fire it by accident.
- Use stdio transport for now (local). Add a README listing every tool.
- Register it in Claude Code for this project (claude mcp add ... --scope local,
  pointing at the built server) and verify it connects (/mcp shows the tools).
- Add tests where they make sense. Follow CLAUDE.md. Update backend/CLAUDE.md and
  the root CLAUDE.md with the MCP server. Then commit and push.
```

Now test it as a user of your own tools. In Claude Code, `/mcp` should list your server. Ask the agent something that needs a tool -- *"list the 5 most recent items in my app"* -- and watch it call your tool and answer from **real app data**. That is your app being operated by an agent from the outside.

---

## 7) Deploy it for any agent (optional, recommended)

So far the server runs locally over stdio -- perfect for Claude Code on your machine. To let **any** agent anywhere use it (Claude Desktop, Cursor, a teammate, another of your own machines), expose it over the network as a **Streamable HTTP** MCP server behind the Traefik you already run, protected by a token.

```text
Deploy my MCP server as a remote Streamable HTTP MCP server so agents on other
machines can use it, behind the existing Traefik.

- Add it to docker-compose.yml as a service, joined to the Traefik network and
  routed over HTTPS at mcp.<surname>.aibr.cz (the same Let's Encrypt resolver the
  app uses -- find it from ~/CLAUDE.md, do not guess).
- Switch the server to the Streamable HTTP transport per current MCP docs.
- Require a bearer token on every request (MCP_SERVER_TOKEN in .env, never
  committed); reject requests without it.
- Rebuild and bring it up. Then verify: register it in Claude Code with
  `claude mcp add --transport http myapp https://mcp.<surname>.aibr.cz/mcp
  --header "Authorization: Bearer <token>"`, run /mcp, and call one tool
  end-to-end against the live app. Update the "Deployed applications" section of
  ~/CLAUDE.md.
```

Now any MCP-capable client can add `https://mcp.<surname>.aibr.cz` with your token and operate your app.

> Exposing **write** tools over the public network is powerful and dangerous. Keep the token secret, start with read-only tools on the public endpoint, and require confirmation for every write.

---

## 8) Security and good practices

- **Least privilege.** Expose the smallest useful tool set. Every extra tool is attack surface and adds confusion for the agent.
- **Read before write.** Ship read tools first. Add create / update / delete only when you trust the flow, and gate each behind an explicit `confirm` argument.
- **Auth on remote servers.** A network MCP server with write tools and no auth is a remote control for your app. A bearer token is the minimum; never commit it.
- **Prompt injection.** An agent calling your tools may be acting on untrusted text (a web page, an email, a document). Treat every tool input as possibly adversarial: validate and scope it, and never let a read tool's output auto-trigger a destructive write.
- **Third-party servers = supply chain.** Review the source, prefer known publishers, watch for typosquatting.
- **Confirm destructive or costly actions.** Deletes, mass updates, anything that spends money -- require human confirmation, consistent with the course's "ask before a destructive operation" rule.
- **Keys out of Git.** Every token lives in `.env` (never in the repo or a screenshot).

---

## 9) Checkpoint

You are done when:

- [ ] You had Claude Code assess and install the MCP servers that fit *this* project, and you can explain what each adds and its risk.
- [ ] `/mcp` shows the servers connected in your project, and you used at least one.
- [ ] You designed your app's MCP tool set from an analysis of the brief + backend, separating read from write.
- [ ] Your own MCP server is implemented in `mcp/`, registered in Claude Code, and you watched an agent operate your app through it.
- [ ] (Optional) The server is deployed at `mcp.<surname>.aibr.cz` behind Traefik with a bearer token, usable by any agent.
- [ ] Secrets live in `.env` (never committed), write tools require confirmation, and the `CLAUDE.md` files are updated.

You have now seen AI from both sides of the tool boundary -- your app *consuming* an agent's tools, and your app *becoming* a tool that any agent can consume.
