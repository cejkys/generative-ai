# V. Deploying your app to your subdomain

Take the app you built in seminar 4 and make it **live** on your own `<surname>.aibr.cz` over HTTPS. You package the frontend and backend as **Docker containers** and put **Traefik** in front of them as a reverse proxy that terminates HTTPS automatically. By the end your app is reachable from the public internet at your subdomain.

> Prerequisites:
> - [Seminar 4](seminar_4.md) finished: your app (frontend + backend) builds and runs on the server in dev, wired to its non-AI data, and is pushed to GitHub. The **AI / LLM smart features are still placeholders** -- we build them in seminar 6.
> - Docker and the Compose plugin installed (seminar 3); `git`, `node`/`npm`, `python3` working.
> - Your VPS **subdomain `<surname>.aibr.cz`** on your row of the [course spreadsheet](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw).

By the end you will have:

- Your app **deployed and reachable at `https://<surname>.aibr.cz`** (Docker containers behind Traefik, automatic HTTPS via Let's Encrypt).
- **Dockerfiles and a `docker-compose.yml`** committed and pushed.
- Services set to **restart on reboot**, so the app survives a server restart.

---

## 1) Quick check from seminar 4

Connect to your server in VS Code (Remote-SSH), open a terminal in your repository, and confirm seminar 4's output is in place:

```bash
cd ~/<repo>
docker --version && docker compose version   # from seminar 3
ls frontend backend CLAUDE.md                 # both apps + dev guidelines
git status                                    # clean, everything pushed
```

> The app should run in dev with its non-AI features working and the smart features still showing placeholders. If not, finish [seminar 4](seminar_4.md) first.

---

## 2) Create the Docker configuration

To go live, each app becomes a **Docker container**. Start Claude Code in your repository and have it write the Docker setup -- but not start anything yet:

```bash
cd ~/<repo>
claude
```

```text
Docker and the Compose plugin are already installed (seminar 3). Create the
Docker configuration to run this app in production, but do NOT start anything
yet.

1. backend/Dockerfile -- multi-stage build: a build stage that installs
   dependencies and builds, then a slim production stage that runs the server on
   its port.
2. frontend/Dockerfile -- multi-stage build: build the production bundle, then
   serve the static files with nginx.
3. docker-compose.yml in the repository root:
   - a backend service and a frontend service
   - a shared network so they can talk to each other
   - restart: always on both
   - environment variables read from a .env file (use env_file so the backend
     gets its configuration from the project .env)
4. .env.example listing every variable the app needs (empty values + a short
   comment on each). Add .env to .gitignore if it is not there already.
5. .dockerignore files so node_modules and secrets never get copied into images.

Use the stack recorded in CLAUDE.md, backend/CLAUDE.md, and frontend/CLAUDE.md.
Update the project CLAUDE.md and ~/CLAUDE.md with the Docker setup. Do not run
docker compose yet -- just create the files.
```

You do not have to understand the `.env` format yet -- let the agent build the real file for you. In the same Claude Code session, paste this:

```text
Create the real .env file for this project from .env.example. It must stay
gitignored and never be committed. Fill it in so the app starts without crashing:

1. For every variable, choose a safe value:
   - Generate real, strong random values for anything the app itself defines --
     a session secret, an internal token, a local database password. Use actual
     random strings, not placeholders like "changeme".
   - Use sensible local defaults for hosts, ports, URLs and database names, and
     make them match the service names and ports in docker-compose.yml.
   - Leave a variable EMPTY only if it is an external credential I must obtain
     myself (for example a third-party or LLM API key -- we add those in
     seminar 6). Make sure an empty value is handled gracefully: the app must
     still boot and run its non-AI features, disabling only the feature that
     needs that key, never crashing on startup.
2. If an empty value would crash the app, add a safe default or guard in the code
   instead, so `docker compose up` always comes up cleanly.
3. Then print me a short table: for each variable -- what it is for, whether you
   filled it or left it empty, and for every empty one, EXACTLY where and how I
   get the real value later (which website, which settings page, what it is
   called) so I can paste it in.

Do not start any containers yet.
```

> `.env` holds your app's configuration and secrets. It is listed in `.gitignore`, so it stays on the server and is never pushed to GitHub. The variables the agent left empty (like an LLM API key) you fill in later -- it just told you where to get each one.

---

## 3) Add Traefik and HTTPS

**Traefik** is a reverse proxy: it accepts requests from the internet and routes each to the right container, and it obtains a free HTTPS certificate automatically (Let's Encrypt). In the same Claude Code session:

```text
Add Traefik as a reverse proxy in docker-compose.yml so the app is served over
HTTPS at my subdomain.

1. Traefik service:
   - entrypoints: web (port 80) and websecure (port 443)
   - automatic HTTP -> HTTPS redirect
   - Let's Encrypt certificates (ACME HTTP challenge), stored in a persisted
     volume (for example /letsencrypt/acme.json)
   - provider: docker (discover services via labels)
2. Add Traefik labels to the frontend and backend services for routing, and
   remove any host port mappings so they are reachable only through Traefik.
   Route the frontend and the backend API the way the app expects.
3. Make sure: every service has restart: always; Docker starts on boot
   (systemctl enable docker); Traefik shares the network with the app.

Subdomain: <surname>.aibr.cz
Let's Encrypt email: <your email>

Update the project CLAUDE.md and ~/CLAUDE.md with the Traefik config and routing
rules. Do not start containers yet -- I will review first.
```

Read the generated `docker-compose.yml` before continuing -- especially the subdomain and email.

---

## 4) Launch and verify on your subdomain

Now bring it up and confirm it really works on the public address:

```text
Start everything with docker compose up -d, then verify and fix until it is
healthy:
1. All containers are running (docker ps) and none is restart-looping.
2. Logs are free of errors (docker logs for each service).
3. https://<surname>.aibr.cz serves the frontend (HTTP 200) and the backend API
   responds.
4. HTTP redirects to HTTPS and the certificate is valid.
5. The app survives a restart: docker compose down && docker compose up -d.

If anything fails, diagnose from the logs (and check DNS / firewall) and fix it,
then re-verify. When it is healthy, update the "Deployed applications" section of
~/CLAUDE.md.
```

Open `https://<surname>.aibr.cz` in your browser -- your app should load over HTTPS. Then commit the deployment:

```text
Confirm .env is NOT tracked by git (it is in .gitignore). Then stage the
deployment files -- both Dockerfiles, docker-compose.yml, any nginx config,
.dockerignore, .env.example, and the updated CLAUDE.md files -- commit with a
clear message, and push.
```

> **On a real project you would not push from the production server.** Changes would flow the other way: you push to GitHub and a CI/CD pipeline deploys. We build the Docker config on the server and push it because it is simpler for the course -- and we still want it in Git.

---

## 5) Checkpoint

You are ready for the next seminar when:

- [ ] Your app is live at `https://<surname>.aibr.cz` and loads over HTTPS.
- [ ] `docker ps` shows the frontend, backend, and Traefik containers running and stable.
- [ ] HTTP redirects to HTTPS and the certificate is valid.
- [ ] The app survives `docker compose down && docker compose up -d`.
- [ ] The Docker and Traefik configuration is committed and pushed; `.env` is **not** in Git.

In the next seminar you give the app real intelligence -- implementing the **smart features** from your brief through the OpenAI API behind a clean abstraction layer.
