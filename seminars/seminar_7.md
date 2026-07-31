# VII. Running an LLM locally, behind your abstraction layer

So far every smart feature has called the OpenAI API. In this seminar you run an open-source model **directly on your VPS**, plug it into the **LLM abstraction layer** you built in seminar 6, and point a smart feature at it. Because the course server is deliberately weak (2 vCPU, no GPU), this turns into an honest demonstration: the small model that fits is **slower and noticeably worse**, so at the end you switch the feature back to the API and stop the local model. The point is not that local LLMs are bad -- it is that the **same wiring on powerful hardware** would run a large local model that works just as well.

> Prerequisites:
> - [Seminar 6](seminar_6.md) finished: your app is deployed at `https://<surname>.aibr.cz`, its smart features run through the backend **LLM abstraction layer**, and Docker + Traefik are in place.
> - You are connected to the server in VS Code (Remote-SSH).

By the end you will have:

- A local LLM stack (**Ollama + Open WebUI**) running in Docker on `https://llm.<surname>.aibr.cz`.
- Your **abstraction layer extended** to switch between the OpenAI provider and the local model by configuration -- no feature code changes.
- A hands-on **comparison** showing the small local model is not good enough on this hardware.
- The feature **switched back to the API** and the local containers **stopped** to reclaim RAM.
- A clear understanding of *when* local makes sense, and how better hardware changes the story.

---

## 1) Quick check

Connect to the server in VS Code (Remote-SSH) and confirm the ground is in place:

```bash
claude --version
docker --version
docker ps           # traefik and your app containers are running
```

> If something is missing, go back to the earlier seminars. There is no n8n yet -- that comes later -- so do not expect an n8n container here.

---

## 2) Why run a model locally

Until now every token your app sends has gone to OpenAI: a third party sees your data, and you pay per token. A **local model** runs on your own VPS -- nothing leaves the server, there are no per-token costs once it is downloaded, and it works without internet.

The trade-off is **quality and speed**. A model small enough to run on 2 vCPU without a GPU is nowhere near a commercial cloud model. For a short chat, classification, extraction, or reranking it can be enough; for heavy generation it is not. This seminar deploys such a model, wires it into your app, and lets you judge for yourself.

---

## 3) Where models live: Hugging Face

The main hub is [**Hugging Face**](https://huggingface.co) -- a registry of open models with search, *model cards* (how a model was trained, on what, with what limits), licences, and community benchmarks. Smaller alternatives exist ([Ollama Library](https://ollama.com/library), Kaggle Models), but Hugging Face covers almost everything you need.

What to look at when choosing:

- **Parameter count** (`1B`, `3B`, `8B`, … -- B = billions). Bigger = smarter, but needs more RAM.
- **Quantization** (`Q4_K_M`, `Q5_K_M`, `Q8_0`, …) -- compressing the weights to lower precision so the model is several times smaller and fits modest RAM, at a small quality cost. `Q4_K_M` is often the sweet spot; higher number = bigger and better, lower = smaller and weaker. These files use the `.gguf` extension.
- **Licence.** `Apache 2.0` and `MIT` are worry-free. `Llama Community License` (Meta) allows only limited commercial use. Some models have their own restrictions.
- **Languages.** The model card lists officially supported languages -- often shorter than you expect. For stronger non-English output, **Qwen2.5** or **Gemma 2** have broader multilingual coverage.
- **Recency.** Last-updated date and download count show how alive a model is. In 2026, models older than a year are usually superseded.

---

## 4) Your server's hardware

You recorded the machine in `~/CLAUDE.md` back in seminar 3. Re-check what is free **right now**, with the app running:

```bash
lscpu | grep -E 'Model name|^CPU\(s\)'   # cores
free -h                                  # RAM: total / used / available
lspci | grep -i vga                      # GPU (a typical VPS has none)
df -h /                                  # free disk (a model is ~1-2 GB)
```

Rough RAM needs for `Q4_K_M` on CPU:

| Model size | RAM (Q4) | Suitable for |
|---|---|---|
| ~1B | ~1 GB | small VPS, Raspberry Pi 5 |
| ~3B | ~2-3 GB | ordinary cloud VPS |
| ~7-8B | ~5-6 GB | desktop / stronger VPS |
| ~13B | ~9-10 GB | workstation |
| ~30B+ | 20+ GB | dedicated hardware or GPU |

The course VPS has roughly **2 vCPU, ~3.7 GB RAM, no GPU**, and your app is already using some of it. So we pick a model that fits *alongside* the running app:

> [`bartowski/Llama-3.2-1B-Instruct-GGUF`](https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF) in `Q4_K_M` (~0.8 GB on disk, ~1 GB in RAM). Alternatives: **Qwen2.5 1.5B Instruct** (Apache 2.0, stronger at code/maths and non-English), or **TinyLlama 1.1B** (even smaller, clearly weaker).

> **We keep the app running.** Stopping it would take `https://<surname>.aibr.cz` offline, so we do not free RAM that way -- we simply choose a model small enough to coexist. Without a GPU, expect only a few tokens per second.

> **Model IDs drift.** These repositories are examples; check Hugging Face for a current small instruct model with a permissive licence if one is gone.

---

## 5) Deploy a local LLM with Claude Code

We use **[Ollama](https://ollama.com)** as the inference runtime (it downloads and runs GGUF models) and **[Open WebUI](https://github.com/open-webui/open-webui)** as the chat UI. Both run in Docker and join your existing Traefik network, so the chat lands on `https://llm.<surname>.aibr.cz` over HTTPS with no extra manual config.

On the server, prepare a directory and start Claude Code:

```bash
mkdir -p ~/local-llm
cd ~/local-llm
claude
```

Paste this prompt:

```text
In the current directory (~/local-llm) deploy a locally-run open-source LLM I can
chat with in the browser and that my app can also call over HTTP. Goal: a chat UI
on my own subdomain answered by a local model -- no OpenAI API, no internet at
inference time.

Take the steps from current docs (ollama.com/docs, github.com/ollama/ollama,
github.com/open-webui/open-webui, huggingface.co/docs/hub/ollama). Versions and
flags change between releases, so verify them.

Hard constraints:
- Ollama and Open WebUI run in Docker via docker-compose in ~/local-llm, not on
  the host directly.
- Join the containers to the existing Traefik network and expose the chat UI over
  HTTPS at llm.<surname>.aibr.cz. Find the real server name (<surname>) from
  ~/CLAUDE.md or the Traefik labels of other services -- do not guess.
- Pull bartowski/Llama-3.2-1B-Instruct-GGUF in Q4_K_M. Ollama pulls straight from
  Hugging Face via hf.co/<user>/<repo>:<quant>. Pull after the container is up
  (e.g. docker compose exec).
- Auth: rely on Open WebUI's built-in auth (first registered account is admin).
  Disable open sign-up with ENABLE_SIGNUP=False in ~/local-llm/.env (chmod 600).
- Persistence: the model and chat history survive a reboot (named volumes).
- Set conservative memory limits (Ollama + Open WebUI together ~2.5 GB) so the
  running app is not starved. Do NOT stop my app -- it must stay live at
  <surname>.aibr.cz.

When done, show me:
1. docker compose ps and the last ~20 log lines of each container,
2. ~/local-llm/docker-compose.yml and the variable names in ~/local-llm/.env,
3. an end-to-end test: send "Hi, introduce yourself in one sentence." and return
   the model's reply,
4. update ~/CLAUDE.md with the new LLM containers: subdomain, model, data
   location, how to add another model, how to start and stop them.
```

---

## 6) Chat with it and feel the difference

Open `https://llm.<surname>.aibr.cz`. The first account you register becomes admin; further sign-ups are blocked. Try a few prompts -- and put the same ones to ChatGPT or Claude to compare:

- "Introduce yourself in one sentence."
- "Write a Python function that returns the factorial of a number."
- "Explain the difference between `let` and `const` in JavaScript, briefly."

The first request takes a few seconds to warm up (the model loads into memory); later ones are faster. You will notice the answers are slower to appear and rougher than the cloud models -- that is expected for a 1B model on CPU.

> To add another model later: `docker compose exec ollama ollama pull hf.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF:Q4_K_M`, then pick it from the dropdown after a refresh. Or just ask Claude Code to do it.

---

## 7) Wire the local model into your abstraction layer

This is the point of the seminar. In [seminar 6](seminar_6.md) you built an LLM abstraction layer designed so the provider could be swapped "without touching feature code." Now we do exactly that. Ollama exposes an **OpenAI-compatible API**, so the same client works against it -- only the base URL and model change.

Start Claude Code in your app repository:

```bash
cd ~/<repo>
claude
```

```text
Extend the backend LLM abstraction layer so it can use the local Ollama model
instead of OpenAI, selected purely by configuration -- without changing any
feature code.

- Ollama exposes an OpenAI-compatible API at http://<ollama-service>:11434/v1
  inside the Docker network. Reuse the existing OpenAI client but point it at that
  base URL when the local provider is selected (a dummy API key is fine for
  Ollama).
- Add env config read from .env, defaulting to openai:
  LLM_PROVIDER=openai|local
  LLM_BASE_URL=...            (the Ollama OpenAI-compatible URL, for local)
  LLM_LOCAL_MODEL=hf.co/bartowski/Llama-3.2-1B-Instruct-GGUF:Q4_K_M
- Make sure the backend container shares a Docker network with the Ollama
  container so it can reach it by service name (adjust the compose networks if
  needed).
- Keep every existing test green; add a test that the provider switch picks the
  right client (mock both). Never call a real API in tests.

Then switch ONE smart feature to the local model so we can compare it fairly.
Follow CLAUDE.md (test-driven, lint clean). Commit and push.
```

> Because everything goes through the abstraction layer, this is a **configuration change**, not a rewrite. Your feature code calls the same `LLM service`; only which model answers changes.

---

## 8) Compare on a real feature -- the honest result

Rebuild the backend so it uses the local provider, then exercise the smart feature you switched:

```text
Redeploy the backend with the local provider active (docker compose up -d
--build). Then run the smart feature that now uses the local model and show me,
side by side, the local result and the OpenAI result for the same input --
including how long each took.
```

Judge it on **your own feature**, not a toy prompt. On 2 vCPU with a 1B model you will typically see:

- **Latency** of several seconds (vs sub-second from the API).
- **Weaker output** -- shakier structured extraction, less reliable formatting, worse non-English.

For most real features this is **not good enough**, and that is a legitimate finding, not a failure. You now know exactly where the line is on this hardware.

---

## 9) Switch back to the API, and stop the local model

Flip the feature back to the reliable provider and reclaim the RAM:

```text
Switch the app back to OpenAI: set LLM_PROVIDER=openai in the server .env and
redeploy the backend (docker compose up -d --build). Verify the smart feature
works well again on https://<surname>.aibr.cz.

Then stop the local LLM to free memory: in ~/local-llm run docker compose stop
(keep the named volumes so the model is not re-downloaded if we return). Show me
free -h before and after, and the exact command to bring the local LLM back up
later.
```

> Use `docker compose stop`, **not** `down -v` -- `-v` would delete the volumes and you would re-download the model. `stop` frees the RAM and CPU while keeping everything ready to restart.

**The lesson.** Nothing about your application code was wrong -- the small model was simply too weak for this box. On a machine with a GPU and more RAM you would pull a much larger model (say a 30B+ instruct model), keep `LLM_PROVIDER=local`, and the **exact same abstraction layer and feature code** would serve strong, private, no-per-token-cost results. The abstraction layer is what makes "OpenAI today, a serious local model tomorrow" a one-line switch.

---

## 10) When a local model makes sense

| Reason | Local model | Cloud API |
|---|---|---|
| Sensitive data (GDPR, health, internal) | nothing leaves the server | data goes to the cloud |
| Cost at high volume | hardware only | pay per token |
| Offline / air-gapped | works without internet | does not work |
| Complex reasoning, long context | weaker | strong |
| Multimodality (images, audio) | limited | available |
| Latency for a public chatbot | slow without a GPU | fast |

In practice the useful pattern is **hybrid**: run a small local model for classification, extraction, or reranking, and reach for the cloud for demanding generation -- and your abstraction layer lets you route per feature.

---

## 11) Checkpoint

You are ready for the next seminar when:

- [ ] Ollama + Open WebUI ran locally at `https://llm.<surname>.aibr.cz` with a small GGUF model.
- [ ] Your abstraction layer can switch between OpenAI and the local model via `LLM_PROVIDER`, with tests green.
- [ ] You compared the local model against the API on a real smart feature and saw the difference.
- [ ] The feature is back on the API, the app works at `https://<surname>.aibr.cz`, and the local containers are stopped (volumes kept).
- [ ] `~/CLAUDE.md` records the local-LLM stack and how to start/stop it.

You have seen both ends of the spectrum -- a hosted frontier API and a private local model -- behind one clean interface. In the next seminar you start automating around your app with **n8n**.
