# VIII. Automating around your app with n8n

Your app is live and smart. In this seminar you add an **automation layer** next to it with **n8n** -- a tool where you build workflows by connecting ready-made blocks in the browser instead of writing scripts. You install n8n in Docker beside your app, put it behind the same Traefik so it gets HTTPS for free, and then build the **n8n workflow you designed in your brief** -- the one that connects *to your app*, so your app can trigger the automation or the automation can act back on the app.

> Prerequisites:
> - [Seminar 7](seminar_7.md) finished (or [seminar 6](seminar_6.md) if you skipped the local-LLM detour): your app is deployed at `https://<surname>.aibr.cz` with Docker + Traefik in place, and you are connected to the server in VS Code (Remote-SSH).
> - Your **OpenAI API key** (course spreadsheet, same one from [seminar 6](seminar_6.md)) -- the AI step in your workflow uses it.
> - Your **`project-brief.md`**: back in [seminar 2](seminar_2.md) the spec coach co-designed one **n8n workflow** with you. That is what we build here.

By the end you will have:

- **n8n running in Docker** in its own `~/n8n` directory, reachable over HTTPS at `https://<surname>.aibr.cz/n8n` -- the same domain as your app, on a subpath -- via the shared Traefik network.
- A first **"hello" workflow** built by hand, so you know the n8n UI (triggers, nodes, expressions, running, activation).
- **Your app connected to n8n**: a touchpoint in the app that triggers a workflow, an **OpenAI** step inside it, and the result written back (to your app's API or a file).
- An updated **`~/CLAUDE.md`** recording the n8n service and the workflow.

---

## 1) Quick check

Connect to the server in VS Code (Remote-SSH), open a terminal in your repository, and confirm the ground is in place:

```bash
cd ~/<repo>
docker --version && docker compose version
docker ps                            # frontend, backend, traefik running
curl -I https://<surname>.aibr.cz    # HTTP/2 200 over HTTPS
```

> If the app is not live, finish [seminar 5](seminar_5.md) (deployment) first. n8n rides on the Traefik that deployment set up.

---

## 2) Why n8n

**n8n** is an automation tool you assemble in the browser from ready-made blocks. Instead of writing a script, you drag **nodes** onto a canvas and wire them together -- one node fetches an email, the next calls an AI model, a third appends a row to a spreadsheet. For most common services (Gmail, Google Sheets, Slack, Notion, OpenAI, and hundreds more) the integration is already built, so you do not deal with auth, SDKs, or API details yourself.

For this course n8n is interesting for two reasons: you build a real automation fast, and you drop an LLM into it with one node.

Typical shapes -- notice how many involve *your app*:

- **App event -> AI -> action.** A user submits a form (or creates a record) in your app; the app calls n8n, an LLM classifies or drafts a reply, and the result is stored or a notification is sent.
- **Schedule -> your app's API -> AI -> report.** Every morning n8n reads data from your app's API, has an LLM summarise it, and emails you the digest.
- **Inbound email -> structured data.** A new invoice email is parsed by an LLM into fields and appended to Google Sheets, the PDF saved to Drive.
- **Service -> service.** New Calendar event -> task in Notion; new Stripe customer -> row in a sheet plus a welcome email.

> **This is exactly the workflow the spec coach sketched with you in [seminar 2](seminar_2.md)** -- a trigger, an AI step, a tool (Gmail / Sheets / Slack), and a path back to your app. Open your `project-brief.md` and re-read that section now; it is your build target for section 9.

---

## 3) How n8n connects to your app

The point of this seminar is the **link between n8n and the app you already built**. There are two directions, and your brief's workflow uses one (or both):

- **App -> n8n (the app triggers the workflow).** Your app calls an n8n **webhook** when something happens -- a form is submitted, a button is pressed, a record is created. n8n does the heavy part (LLM, third-party tools) and the app stays thin.
- **n8n -> app (the automation acts on the app).** n8n runs on a **schedule** or an external trigger, then calls **your app's API** to read or write data -- generating a daily summary, enriching a record, posting a result back.

> **Architecture for the app -> n8n direction.** The frontend calls **your backend** (e.g. `POST /api/contact`), and the backend forwards the request to the **n8n webhook**. The backend is a thin proxy -- all the logic (LLM, storage) lives in n8n. This keeps the browser from ever calling a different domain, so you avoid CORS problems and never expose the webhook URL to the client.

> **No natural link in your app?** If your project genuinely has nothing to automate around, that is fine -- build a **standalone workflow** instead (e.g. classify incoming email, or a morning AI brief on a schedule). You will practise every n8n skill the same way; you just skip the app-side prompt in section 9. See the note there.

---

## 4) Install n8n in Docker, beside your app

We install n8n **next to** your app -- its own directory, its own `docker-compose.yml`. That way n8n does not mix with your app's code (it stays out of your git repo) and you can start or stop it independently. It joins the **same Docker network as Traefik**, which routes the `/n8n` path of your existing domain to it -- so HTTPS and routing to `https://<surname>.aibr.cz/n8n` are handled automatically, with **no new subdomain and no second certificate**.

> **Why a subpath, not a subdomain?** Your app already answers on `<surname>.aibr.cz`, and the course DNS is a single wildcard `*.aibr.cz` -- which covers `<surname>.aibr.cz` but **not** a deeper name like `n8n.<surname>.aibr.cz` (a wildcard matches exactly one label, and the app's TLS certificate does not cover it either). Hanging n8n off the `/n8n` path of the domain you already have means no new DNS record, no new certificate, and one less moving part. Traefik simply sends requests for `/n8n` to n8n and everything else to your app.

On the server, create a directory for n8n and start Claude Code in it:

```bash
mkdir -p ~/n8n
cd ~/n8n
claude
```

Paste this prompt:

```text
In the current directory (~/n8n) set up n8n as a standalone Docker service that
attaches to the Traefik reverse proxy already running for my app. Do NOT start
the container yet -- just prepare the configuration so I can review it.

First find the external Docker network Traefik uses and the Let's Encrypt
certificate resolver name -- read them from my app's compose file in ~/<repo>
(docker-compose.yml) and from ~/CLAUDE.md. Do not guess; reuse the same network
and resolver.

Create:

1. docker-compose.yml with an n8n service:
   - image: docker.n8n.io/n8nio/n8n (latest stable)
   - container_name: n8n
   - restart: always
   - named volume n8n_data -> /home/node/.n8n
   - attached to the existing Traefik network (external: true)
   - do NOT publish port 5678 to the host (reachable only through Traefik)

2. Environment for the service (n8n served from the /n8n subpath of my
   existing domain, NOT a subdomain):
   - N8N_HOST=<surname>.aibr.cz
   - N8N_PORT=5678
   - N8N_PROTOCOL=https
   - N8N_PATH=/n8n/                            (leading + trailing slash required)
   - N8N_EDITOR_BASE_URL=https://<surname>.aibr.cz/n8n/
   - WEBHOOK_URL=https://<surname>.aibr.cz/n8n/
   - GENERIC_TIMEZONE=Europe/Prague
   - TZ=Europe/Prague
   - N8N_SECURE_COOKIE=true
   - N8N_BASIC_AUTH_ACTIVE=true
   - N8N_BASIC_AUTH_USER and N8N_BASIC_AUTH_PASSWORD read from .env
     (do not hardcode the values in docker-compose.yml)

3. Traefik labels for routing + HTTPS:
   - traefik.enable=true
   - a router matching Host `<surname>.aibr.cz` AND PathPrefix `/n8n` on the
     websecure entrypoint
   - give this router a HIGHER priority than my app's router, so `/n8n` wins
     over the app's catch-all Host rule
   - do NOT add a StripPrefix middleware -- n8n serves itself from /n8n
     (N8N_PATH), so Traefik must forward the full /n8n/... path unchanged
   - TLS via the SAME Let's Encrypt resolver my app already uses -- this reuses
     the certificate already issued for <surname>.aibr.cz, so no new cert is
     requested
   - traefik.http.services.n8n.loadbalancer.server.port=5678

4. A .env file with two variables, values left empty for me to fill:
   - N8N_BASIC_AUTH_USER
   - N8N_BASIC_AUTH_PASSWORD

5. Update ~/CLAUDE.md: add n8n to the "Deployed applications" section
   (the https://<surname>.aibr.cz/n8n URL, path to the compose file, the
   volume, how to log in).

Domain: <surname>.aibr.cz   (n8n lives on the /n8n subpath)
```

> Replace `<surname>` with your real subdomain (the same one as your app) and `<repo>` with your app's directory name.

---

## 5) Set the login credentials

In the VS Code file tree open `~/n8n/.env` and fill in the username and password you will use to reach n8n:

```
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=<a-strong-password>
```

Save (`Ctrl+S`).

> Store this password somewhere safe (a password manager) -- you need it on every visit. This Basic Auth sits **in front of** n8n; you also set an n8n account password on first login (next section).

---

## 6) Launch and verify

Back in Claude Code (still in `~/n8n`), start it and let the agent confirm it is healthy:

```text
Start n8n with docker compose up -d in the current directory, then verify and fix
until it is healthy:

1. The n8n container is running and not restart-looping (docker ps, STATUS column).
2. n8n logs are free of errors (docker logs n8n).
3. Traefik picked up the new router (docker logs <traefik-container> | grep -i n8n).
4. https://<surname>.aibr.cz/n8n/ responds (curl -I) -- expect HTTP 401 (Basic
   Auth) or 200, definitely not 404 or 502.
5. The app itself is unaffected: https://<surname>.aibr.cz/ still serves the
   app (the new /n8n router must not shadow the app's Host rule).
6. The HTTPS certificate is valid -- the same one already issued for
   <surname>.aibr.cz (no new certificate is created for a subpath).

If anything fails, diagnose it from the logs (both Traefik and n8n) and fix it,
then re-verify.
```

> Because n8n reuses the certificate your app already has for `<surname>.aibr.cz`, there is normally no new-certificate wait. If you do see a TLS error, it usually means the app's own certificate isn't issued yet -- finish [seminar 5](seminar_5.md) first.

---

## 7) Log in and build a first workflow

Open `https://<surname>.aibr.cz/n8n` in your browser.

1. The browser first asks for **Basic Auth** -- enter the username and password from `.env`.
2. n8n then runs a short first-time setup (owner name, email, an n8n account password). Fill it in and continue to the main screen.

Now build a trivial workflow just to prove the canvas works -- the real one comes in section 9:

1. In the left menu open **Workflows** -> **Create Workflow** (top right). An empty canvas opens.
2. Click **Add first step** in the middle. The trigger panel opens.
3. Choose **Trigger manually** (shown as *When clicking 'Execute workflow'*). The node lands on the canvas.
4. Hover the right edge of the trigger -- a **+** appears. Click it, search for and add **Edit Fields (Set)**.
5. In the **Edit Fields** node:
   - leave **Mode** on **Manual Mapping**
   - under **Fields to Set** click **Add Field**: **Name** `message`, **Type** `String`, **Value** `Hello from n8n!`
   - close the node panel with the ✕
6. Click **Save** (top right, or `Ctrl+S`) and give the workflow any name.
7. Click **Execute workflow** at the bottom. Both nodes should get a green outline.
8. Click the **Edit Fields** node -- the **OUTPUT** panel shows:

   ```json
   [
     {
       "message": "Hello from n8n!"
     }
   ]
   ```

If the run went green and the output matches, n8n works and you know the basic loop.

---

## 8) The n8n concepts you'll use

Before wiring n8n to your app, here are the building blocks the next section relies on.

**Triggers** -- the first node, deciding *when* a workflow runs. Under **On a trigger** you'll find:

| Trigger | Runs when |
|---|---|
| **Trigger manually** | you click Execute -- handy for debugging |
| **On a schedule** | a Cron expression / interval fires (e.g. `0 7 * * *`) |
| **On webhook call** | a public HTTPS URL receives an HTTP request -- this is how **your app triggers n8n** |
| **On form submission** | n8n hosts a form under its own URL (`/n8n/form/...`) |
| Integration triggers | *On new email (Gmail)*, *On new row (Sheets)*, *On new message (Slack)*, ... |

**Adding and wiring nodes** -- hover a node's right edge for the **+**, click, search (`openai`, `http`, `set`, `merge`, `if`), and pick a node; it connects with a line. Drag to move, `Delete` to remove, `Ctrl+C`/`V` to copy. Branch by running `+` from one node into two different followers.

**Configuring a node** -- clicking a node opens its detail, usually with **Credentials** (stored once, reused), **Parameters** (what it does -- URL, model, sheet name), and **Options** (timeout, retry). To use data from earlier nodes, switch a field to **Expression** mode and reference values as `{{ $json.fieldName }}` or `{{ $('Node Name').item.json.field }}`; n8n shows a live preview on the right.

**Running and debugging** -- **Execute step** on an open node runs up to that node; **Execute workflow** runs the whole thing from the trigger. Green outline = OK, red = error; the **OUTPUT** panel shows each node's data. **Executions** in the left menu keeps the full run history.

**Activation** -- a workflow with a real trigger (Webhook, Schedule) only fires once you flip **Inactive -> Active** (top right). Manual triggers don't need it.

> A webhook has **two** URLs: a **Test** URL (only while the editor is open and you click *Listen for test event*) and a **Production** URL (only when the workflow is Active). Use Test while building, Production once it's live. On this setup both URLs sit under the subpath, e.g. `https://<surname>.aibr.cz/n8n/webhook/...`.

---

## 9) Connect n8n to your app

This is the main event: build the workflow from your `project-brief.md` and wire it to your app. We do it in **two prompts** through Claude Code -- one for the app side, one for the n8n side -- so there is almost no manual clicking in the n8n UI.

The worked example below is a **contact form**: the app gains a `/contact` page that posts a message to the backend, the backend forwards it to an n8n webhook, n8n has OpenAI draft a polite reply, and the result is stored. **Adapt the prompts to your brief's actual workflow** -- the trigger, the AI step, and the destination are yours to change.

> **Standalone-workflow path.** If your app has no natural hook (section 3), skip **Prompt 1** and jump to **Prompt 2**, replacing the webhook trigger with a **Schedule** trigger and dropping the app-callback -- e.g. "every morning at 7:00, fetch an RSS feed, have OpenAI summarise it, and email me." Everything else (the OpenAI credential, activation, testing) is identical.

### Prompt 1 -- the touchpoint in your app

Prepare the OpenAI key and an n8n API key first (the second prompt needs both):

- **n8n API key:** in n8n, click your avatar / initials at the bottom of the left menu -> **Settings** -> **n8n API** -> **Create an API key**. Copy it (shown once).
- **OpenAI API key:** the one from [seminar 6](seminar_6.md) / the course spreadsheet.

Open `~/n8n/.env` in VS Code and add both:

```
N8N_API_KEY=<your-n8n-api-key>
OPENAI_API_KEY=<your-openai-key>
```

Now, on the server in your app's repository:

```bash
cd ~/<repo>
claude
```

```text
Add a contact form to this app (adapt to my project-brief.md workflow if it
differs -- same shape: a UI touchpoint that posts to the backend, which forwards
to an n8n webhook). First read the project structure and visual style so the new
parts match the rest of the app -- do not guess the tech stack, detect it.

1. Frontend -- a new /contact page with a form (name, email, message). Show a
   sensible success/error message after submit, and add a link in the main nav.
   Style it like the rest of the app.

2. Backend -- an endpoint POST /api/contact that accepts JSON, validates it, and
   forwards it as JSON to the URL in the env var N8N_CONTACT_WEBHOOK_URL. No other
   logic -- n8n does the rest. Return 200 on success, 502 if n8n is unreachable.

3. Add N8N_CONTACT_WEBHOOK_URL to .env.example (empty value + a short comment).
   Leave it empty in .env for now; we fill it after the workflow exists.

4. Run the app locally and confirm /contact renders and the form looks right.

5. Commit with a descriptive message and push. Follow CLAUDE.md (test-driven,
   lint clean, Conventional Commits).
```

Open `/contact` locally and check the look. If something is off, correct it with a short follow-up.

### Prompt 2 -- the n8n workflow + end-to-end test

Run this on the server, from your home directory:

```bash
cd ~
claude
```

```text
Goal: connect my app to n8n. The app already has /contact, whose backend forwards
JSON to N8N_CONTACT_WEBHOOK_URL. Build the workflow that receives that webhook,
has OpenAI write a polite draft reply, and stores the result. Do the whole n8n
setup programmatically -- no clicking in the n8n UI.

Before you start, read ~/CLAUDE.md, ~/n8n/, and ~/<repo> for context. The secrets
are in ~/n8n/.env -- never print them to logs or commit them.

1. Create ~/data/contact-form.csv with a sensible header (date, name, email,
   message, suggested reply). You create the file now; n8n only appends rows.
   The n8n container runs as UID 1000, so ~/data and the CSV must be writable by
   UID 1000 (typically chown -R 1000:1000 ~/data after creating it).

2. Bind-mount ~/data as /data inside the n8n container (edit
   ~/n8n/docker-compose.yml), restart n8n, and confirm the file is visible and
   writable from inside (docker exec).

3. In n8n, create an OpenAI credential (from OPENAI_API_KEY) and a workflow
   "Contact form -> AI draft". Three nodes: a Webhook (path "contact-form",
   method POST), an OpenAI node that writes a short, polite reply to the message,
   and a node that appends a row to /data/contact-form.csv (date, name, email,
   message, suggested reply). Then activate the workflow.

   For the setup use the most reliable path -- either the n8n REST API
   (https://<surname>.aibr.cz/n8n/api/v1/, header X-N8N-API-KEY from ~/n8n/.env)
   or the n8n CLI inside the container (docker exec n8n n8n import:workflow /
   import:credentials from JSON you prepare). Pick node names, the OpenAI model,
   and the CSV-write method based on what the current n8n version does reliably
   (some file-append nodes are buggy -- if you hit that, use an alternative such
   as an Execute Command shell append).

4. Put the webhook Production URL into the app's .env (N8N_CONTACT_WEBHOOK_URL)
   and restart the backend. Confirm the URL sits under the subpath, i.e.
   https://<surname>.aibr.cz/n8n/webhook/contact-form -- not a bare /webhook/
   path, which would 404 through Traefik.

5. End-to-end test (curl only, no clicking):
   - POST a test message to /api/contact
   - confirm a correct new row with a non-empty AI reply landed in the CSV
   - confirm in n8n Executions that the run succeeded
   - send a second test with different data to be sure

6. Update ~/CLAUDE.md with /contact, the webhook URL, the CSV file, and the new
   workflow.

Domain: <surname>.aibr.cz   (n8n on the /n8n subpath)
App repository: <repo>
```

When it finishes, open the workflow in the n8n UI and see how Claude Code built it. **Executions** shows both test runs.

> **Want n8n to write back into your app instead of a CSV?** If your app has (or you add) an endpoint like `POST /api/contact/reply`, point the final node at that endpoint instead of the file. That is the **n8n -> app** direction from section 3 -- the automation feeding results straight back into your application.

---

## 10) Checkpoint

You are ready for the next seminar when:

- [ ] n8n runs in `~/n8n` as its own Docker service and is reachable at `https://<surname>.aibr.cz/n8n` over HTTPS (shared Traefik network, reusing the app's certificate -- no manual certificate work).
- [ ] The `n8n_data` volume persists workflows and credentials across a container restart.
- [ ] You built and ran a first workflow by hand and know the UI (triggers, nodes, expressions, running, activation).
- [ ] Your app and n8n are connected: a touchpoint triggers a workflow, an **OpenAI** step runs inside it, and the result is stored (CSV or your app's API).
- [ ] The end-to-end test passes and both runs show in **Executions**.
- [ ] `~/CLAUDE.md` records the n8n service and the workflow.

In the next seminar you go further into agents: **MCP servers** (tools your coding agent and other AI clients can call) and **personal AI agents** that run on your server and talk to you through a chat.
