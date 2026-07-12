# VI. LLM API integration

Your app is live but not yet smart. In this seminar you implement the **smart features** from your `project-brief.md` -- the parts that call an **LLM / AI API** -- and ship them to your subdomain. You go through a clean **abstraction layer**, turn each smart feature into a written assignment, and let Claude Code build them end to end. Along the way you meet the full **OpenAI API palette** your features can draw on: text, vision, web search, speech-to-text, text-to-speech, and image generation. A chatbot is just one example of a smart feature.

> Prerequisites:
> - [Seminar 5](seminar_5.md) finished: your app is deployed and reachable at `https://<surname>.aibr.cz`.
> - A provided **OpenAI API key** on your row of the [course spreadsheet](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw).

By the end you will have:

- Your **OpenAI API key** configured in the project `.env` (never committed).
- An **LLM abstraction layer** in the backend, so the provider can be swapped without touching feature code.
- **`assignment/api_feature_1.md … api_feature_x.md`** -- one complex assignment per smart feature, aware of every API capability.
- Each **smart feature implemented** (backend API call, frontend, database if needed, tests), committed and pushed.
- The app **redeployed** so the live site runs the smart features.

---

## 1) Quick check from seminar 5

Connect to your server in VS Code (Remote-SSH), open a terminal in your repository, and confirm the deployment from seminar 5 is live:

```bash
cd ~/<repo>
docker ps                       # frontend, backend, traefik running
curl -I https://<surname>.aibr.cz   # HTTP/2 200 over HTTPS
git status                      # clean, everything pushed
```

> If the app is not live yet, finish [seminar 5](seminar_5.md) first. The smart features still show placeholders from seminar 4 -- that is what we replace here.

---

## 2) What LLM API integration adds

A **smart feature** is any part of your app that calls an **LLM / AI API** to do something a plain database cannot: summarise text, extract structured data from a document, classify input, generate content, transcribe audio, read an image, run a web search. Your `project-brief.md` named one or more of these, and seminar 4 left them as placeholders. Now we build them for real.

Two ideas shape how we do it:

- **An abstraction layer.** The rest of the app never calls the OpenAI SDK directly. It calls one **LLM service** that hides the provider. Today that is OpenAI; swapping it for Anthropic or a local model later means changing one file, not the whole app.
- **One assignment per feature.** Just like the chunks in seminar 4, each smart feature gets its own written assignment in `assignment/`, then is implemented end to end (backend, frontend, database if needed, tests) and pushed.

> A **chatbot** is simply one kind of smart feature -- a chat endpoint plus a chat widget. If your brief includes one, it becomes one `api_feature` assignment like any other; there is no special chatbot procedure.

---

## 3) How the OpenAI API works

When your app uses a model, your **backend** sends an HTTP POST with a JSON body to the provider's endpoint and gets a JSON response back:

```
Your app  ──HTTP POST + JSON──►  OpenAI API endpoint
                                        │
                                 model processes it
                                        │
Your app  ◄──── JSON response ───  generated output
```

Each request carries the **model**, the **input** (a prompt or a list of messages), and **generation parameters**. Authentication is a **Bearer token** -- your API key in the `Authorization` header. The key identifies your account and never belongs in code; it lives in an environment variable (`.env`).

OpenAI has two main text endpoints. Your abstraction layer can use either; the agent will pick based on the SDK it wires up:

- **Chat Completions** (`/v1/chat/completions`) -- the older, widely supported endpoint. Input is an array of messages with roles (`system`, `user`, `assistant`).
- **Responses** (`/v1/responses`) -- the newer endpoint, recommended for new projects. Input can be a plain string, system instructions go in an `instructions` field, and it supports built-in tools like `web_search`.

---

## 4) The parameters you can tune

Four knobs shape almost every text call. Your feature assignments (below) set sensible values per feature; understanding them helps you review and adjust.

| Parameter | What it does |
|---|---|
| `model` | Which model answers -- trades quality for speed/cost. |
| `temperature` | How random the output is (see the scale below). |
| `max_tokens` / `max_output_tokens` | The maximum length of the answer, in tokens. |
| **system prompt** / `instructions` | The standing instruction that sets the model's role and rules. |

**Temperature** scale -- extraction and classification want it low; creative generation may want it higher:

| Temperature | Behaviour | Good for |
|---|---|---|
| `0.0` | Deterministic -- always the most likely token | Facts, code, extraction, classification |
| `0.1`–`0.3` | Minimal variation, very consistent | Summarisation, translation, most production tasks |
| `0.4`–`0.7` | Balanced -- more variety, still coherent | Conversational replies, copywriting |
| `0.8`–`1.0` | Creative, less predictable | Brainstorming, stories |
| `> 1.0` | Often incoherent / hallucinated | Rarely useful |

> **The system prompt is your biggest lever.** Changing "You are a precise technical assistant" to "You are a playful marketplace vendor" changes the whole tone and behaviour more than any numeric parameter. Each smart feature should have a system prompt tuned to its job.

> **Model IDs drift.** Names like `gpt-4o-mini` (fast, cheap) and `gpt-4o` (higher quality) are examples; the current IDs change over time. Check [platform.openai.com/docs/models](https://platform.openai.com/docs/models) and pick a current model. Keep the model in `.env` (`LLM_MODEL`) so swapping it is a one-line change.

---

## 5) The API modalities your features can use

Text generation is only part of the API. Depending on what your brief describes, a smart feature might use any of these. Keep the whole palette in mind -- the assignment step below makes the agent aware of all of them so it maps each feature to the right capability.

| Modality | Endpoint | Use it for |
|---|---|---|
| **Text generation** | `/v1/chat/completions`, `/v1/responses` | Summarise, classify, extract, generate, chat |
| **Vision (image analysis)** | Chat/Responses with an image input | "What is in this photo?", read a receipt, describe an image |
| **Web search** | Responses with `tools: [{ "type": "web_search" }]` | Answers that need current information from the internet |
| **Speech-to-Text** | `/v1/audio/transcriptions` | Transcribe an uploaded audio file (Whisper / `gpt-4o-transcribe`) |
| **Text-to-Speech** | `/v1/audio/speech` | Read text aloud in a chosen voice |
| **Image generation** | `/v1/images/generations` | Create an image from a text prompt (`gpt-image-1`) |
| **Embeddings** | `/v1/embeddings` | Turn text into vectors for search / similarity (used in the RAG seminar) |

> These are exactly the kinds of ideas the spec coach may have suggested for smart features back in [seminar 2](seminar_2.md) -- e.g. "photo → which recycling bin" (vision), "upload a voice note → transcript" (speech-to-text), "generate a cover image" (image generation). Whatever your brief chose, the API can back it.

---

## 6) Your OpenAI API key

The smart features authenticate to OpenAI with an **API key**. You have been **given a key** on your row of the [course spreadsheet](https://czuvpraze-my.sharepoint.com/:x:/g/personal/cejkamartin_pef_czu_cz/IQD-dxRrBUeASY3EBbQhtN5hAaIy2zM-f2LNzeGdQhvNQaU?e=e4bGqw) -- copy it. Add it, and the model configuration, to the project `.env` (the same file `docker-compose` reads; the backend loads it in dev too):

```
OPENAI_API_KEY=sk-...            # from the course spreadsheet (or your own)
LLM_MODEL=gpt-4o-mini            # a small, low-cost model -- see the note in section 4
LLM_TEMPERATURE=0.3
LLM_MAX_TOKENS=1024
```

> **Creating your own key** (you do not need to for the course, but you should know how): sign in at [platform.openai.com](https://platform.openai.com) → **API keys** → **Create new secret key** → copy it immediately (it is shown only once). A key needs billing/credits on the account to work.

> **Never commit the key.** Confirm `.env` is covered by `.gitignore` and that only `.env.example` (with empty values) is tracked. Do not paste the key into prompts.

---

## 7) Create the LLM abstraction layer

Before building features, create the shared service they all go through. In Claude Code:

```text
Create an LLM abstraction layer (an "LLM service" / adapter) in the backend, so
the rest of the app never calls the OpenAI SDK directly.

Requirements:
- Default provider: the OpenAI API.
- API key, model name, temperature, and max tokens are read from environment
  variables (OPENAI_API_KEY, LLM_MODEL, LLM_TEMPERATURE, LLM_MAX_TOKENS) supplied
  via .env in dev and the container environment in production.
- The rest of the app calls only this service. Swapping OpenAI for another
  provider (Anthropic, a local model) later must mean changing only this file.
- Design it to grow: expose a text/chat method now, and structure it so methods
  for other modalities (vision, speech-to-text, text-to-speech, image
  generation, embeddings) can be added the same way.
- Add error handling for timeouts and API errors, returning clear messages and
  sensible HTTP status codes.
- Add unit tests that MOCK the provider -- tests must not call the real API.
- If any existing code already calls an LLM API directly, refactor it to go
  through this service.

Look up the current OpenAI SDK usage from the official docs before writing the
calls. Follow CLAUDE.md (test-driven, lint clean). Update backend/CLAUDE.md with
the LLM layer. Then commit and push.
```

> The architecture is: your feature code → the LLM service (the abstraction) → the OpenAI provider (the only place the SDK lives). Business logic never knows which provider is behind it.

---

## 8) Turn each smart feature into an assignment

Now the universal step: one prompt that reads your brief, finds every smart feature, and writes a complex implementation assignment for each. It is **aware of the whole API palette**, so it maps each feature to the right capability -- text, vision, web search, speech-to-text, text-to-speech, or image generation.

```text
Read @project-brief.md and identify every SMART feature -- each part of the app
that needs an LLM / AI API. These are the features we deferred from seminar 4.

The OpenAI API offers all of these capabilities; choose the right one for each
feature (a feature may combine several):
- Text generation (Chat Completions / Responses): summarise, classify, extract
  structured data, generate text, converse (chatbot).
- Vision: analyse or describe an uploaded image (e.g. read a receipt, sort a
  photo).
- Web search (Responses web_search tool): answers needing current information.
- Speech-to-Text (/v1/audio/transcriptions, Whisper / gpt-4o-transcribe):
  transcribe an uploaded audio file.
- Text-to-Speech (/v1/audio/speech): read text aloud in a chosen voice.
- Image generation (/v1/images/generations, gpt-image-1): create an image from
  a prompt.
- Embeddings: only if a feature needs semantic search (that is the RAG seminar).

For each smart feature, write a complex implementation assignment and save it as
assignment/api_feature_1.md, assignment/api_feature_2.md, ... Each file is a
self-contained brief the coding agent will implement end to end. Include in each:

## Feature
What it does from the user's point of view, and where it lives in the app.

## Backend
- The API endpoint(s) to add.
- Which OpenAI capability/modality it uses and the request/response shape.
- The system/user prompt (or, for audio/image, the parameters: voice, size,
  language, etc.), and the model, temperature, and max_tokens to use via the env
  configuration.
- It MUST go through the existing LLM abstraction layer -- never the SDK
  directly. If the modality is new, extend the abstraction layer with a method
  for it rather than bypassing it.
- Input validation, error handling, and what to return on failure.

## Data
Any database changes needed (tables/columns) -- or "none".

## Frontend
The UI to build or wire up: where it appears, its inputs (text box, file upload,
audio recorder, ...), and how results, loading, and errors are shown. Replace the
seminar-4 placeholder for this feature with the real call.

## Tests
Backend tests (mock the LLM provider) and a check of the end-to-end flow.

## Done + commit
How to verify the feature works, ending with the line: "Commit and push."

When done, list the api_feature files you created with a one-line summary and the
modality each uses.
```

Skim the generated `assignment/api_feature_*.md` files and adjust anything -- the modality choice, the prompt wording, the model, the UI. These are the source of truth for the next step.

---

## 9) Implement each smart feature

Work through the feature assignments one at a time. For each, in Claude Code:

```text
Implement @assignment/api_feature_1.md. Follow it exactly and follow CLAUDE.md
(test-driven, lint clean, go through the LLM abstraction layer -- never call the
OpenAI SDK directly). Run the verification it lists, then commit and push.
```

Then repeat with `@assignment/api_feature_2.md`, and so on. The loop for every feature:

1. **Point the agent at the assignment.** For a bigger feature, press `Shift+Tab` into **Plan** mode first and review the plan.
2. **Let it implement** the backend endpoint, the frontend wiring, any database change, and the tests -- approving actions as it goes.
3. **Verify for real:** call the endpoint (or use the UI), confirm it actually reaches OpenAI and returns a sensible result, and check the loading and error states. Run the tests.
4. **If it misbehaves**, describe the problem precisely and let it fix, then re-verify.
5. **Commit and push** -- each assignment ends with a push, so GitHub always has a working checkpoint.

```bash
git add -A
git commit -m "feat: <smart feature> via the LLM API"
git push
```

> **These calls cost money.** Every request spends credits from the API key. While developing, keep prompts and `LLM_MAX_TOKENS` modest, and do not loop the model needlessly. Watch usage at [platform.openai.com/usage](https://platform.openai.com/usage).

---

## 10) Explore the API hands-on (optional)

You do not need to run any of this to finish the seminar -- the agent implements whatever your features need. But because every project chose different smart features, the best way to build intuition for the parameters and modalities is to poke at the raw API yourself in a sandbox.

Download the **OpenAI API playground** -- [`data/openai-api-swagger.html`](https://github.com/pesout/generativni-ai-czu/blob/main/data/openai-api-swagger.html) -- and open it in your browser. Click **Authorize**, paste your `sk-...` key, and try the pre-filled examples for each endpoint.

Experiments worth a few minutes:

- **Temperature.** Send the same Chat Completions prompt with `temperature` 0, 0.7, and 1.5. How do the answers differ?
- **System prompt.** Give the model a role ("answer like a marketplace vendor") and confirm it obeys.
- **max_tokens.** Set it very low (e.g. 50) and watch the answer get cut short.
- **Model.** Compare `gpt-4o-mini` vs a larger model on the same question.
- **Web search.** Use the Responses endpoint with `tools: [{ "type": "web_search" }]` and ask about a current event.
- **Speech-to-Text.** Upload a short audio file to `/v1/audio/transcriptions`; try with and without a `language` hint.
- **Text-to-Speech.** Send text to `/v1/audio/speech` with different `voice` and `instructions` values and listen.
- **Image generation.** Generate a logo or icon for your project with `/v1/images/generations`; compare `quality` and `size`.

> Whatever you learn here feeds straight back into your feature assignments -- a better system prompt, a lower temperature for extraction, the right voice for a text-to-speech feature.

---

## 11) Redeploy with the smart features live

Your live containers are still running the pre-feature build. Rebuild them so the deployed site gets the smart features:

```text
Rebuild and restart the deployed app so https://<surname>.aibr.cz includes the
new smart features. First confirm the project .env on the server has
OPENAI_API_KEY and the LLM_* variables set, and that docker-compose passes them
to the backend service (env_file). Then run: docker compose up -d --build. Verify
each smart feature works on the live subdomain, check the logs, and confirm the
app survives a restart. Update ~/CLAUDE.md if anything about the deployment
changed.
```

Open `https://<surname>.aibr.cz`, use a smart feature end to end, and confirm it works over HTTPS. Commit and push any config changes.

> The deployed backend needs the real key in the server's `.env` -- `.env` is not in Git, so it lives only on the server. Never bake the key into an image or a committed file.

---

## 12) Checkpoint

You are ready for the next seminar when:

- [ ] The OpenAI key is in the project `.env` and gitignored; only `.env.example` is tracked.
- [ ] An LLM abstraction layer exists in the backend, with tests that mock the provider.
- [ ] `assignment/api_feature_1.md … api_feature_x.md` describe every smart feature and the modality each uses.
- [ ] Each smart feature is implemented (backend, frontend, database if needed, tests), verified, committed, and **pushed**.
- [ ] The app is redeployed and the smart features work on the live subdomain.

In the next seminar you connect your app to **n8n** -- automating workflows around it (a trigger, an AI step, a tool like Gmail or Sheets, and back to your app).
