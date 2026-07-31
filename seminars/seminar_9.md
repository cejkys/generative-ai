# IX. RAG: answering over your own documents, inside your app

Your app can already call an LLM (seminar 6) and even a local one (seminar 7). But the model only knows what it was trained on -- not *your* files. In this seminar you add **RAG** (*Retrieval-Augmented Generation*): a smart feature that answers questions over your own documents, **with citations**, and lives **inside the app you already built**. You add a **vector database** (Qdrant) on the app's Docker network, index the files in `docs/`, extend your **LLM abstraction layer** with embeddings, and wire a RAG-powered smart feature into the frontend -- so the answer shows up at `https://<surname>.aibr.cz`, not on a separate site.

> Prerequisites:
> - [Seminar 6](seminar_6.md) finished: your app is deployed at `https://<surname>.aibr.cz`, its smart features run through the backend **LLM abstraction layer**, and `OPENAI_API_KEY` is in the project `.env`.
> - If you did [seminar 7](seminar_7.md) (local LLM), its containers are **stopped** -- we confirm that below, and reuse the freed RAM.
> - You are connected to the server in VS Code (Remote-SSH).
> - A few **documents to ask about** -- PDF and/or `.txt` / `.md`. For the first test, 2--5 files so indexing takes seconds, not minutes.

By the end you will have:

- **Qdrant** running in Docker on the app's network (internal only, persisted storage).
- Your documents in `docs/`, **chunked and embedded** into Qdrant, with a hash check so a restart does not re-embed unchanged files.
- Your **abstraction layer extended** with an embeddings method -- RAG never calls the OpenAI SDK directly.
- A **RAG smart feature in your app**: a backend `ask` endpoint and a frontend that shows the answer with sources (a text answer, or a chatbot), live at `https://<surname>.aibr.cz`.
- Updated **`~/CLAUDE.md`** and **`backend/CLAUDE.md`**.

---

## 1) Quick check

Connect to the server in VS Code (Remote-SSH) and confirm the ground is in place:

```bash
cd ~/<repo>
claude --version
docker --version
docker ps        # traefik, your app (frontend/backend), and n8n running
```

The **local LLM from seminar 7 should not be running** -- you stopped it at the end of that seminar, and RAG reuses that RAM. Confirm, and stop it if it somehow came back up:

```bash
docker ps | grep -i -E 'ollama|open-webui' || echo "local LLM is stopped -- good"
# if it IS listed: cd ~/local-llm && docker compose stop && cd ~/<repo>
```

> We only **stop** the local LLM (keep its named volumes), never `down -v` -- that would delete the downloaded model. `llm.<surname>.aibr.cz` stays reserved for it; RAG does **not** take a subdomain (see section 4).

---

## 2) What RAG is, and when to build your own

**RAG** lets an LLM answer over your own documents **without fine-tuning**. The idea is simple: before you send the model a question, you find the few most relevant snippets from your material and hand them to the model as context. It then answers *from those snippets*, not from its training memory -- and can show **citations** for where each fact came from.

Typical use cases:

- Company wiki, internal policies, manuals.
- Contracts, annual reports, legal material.
- Study notes, textbooks, lecture material.
- Customer support over product documentation.
- A personal "second brain" over your own files.

Before building your own, check whether a hosted tool is enough:

| Tool | Good for | Limits |
|---|---|---|
| **ChatGPT Projects / Custom GPT** | one person, a few dozen files | file size/count caps, no integration into your own app |
| **Claude Projects** | one person, docs that fit the context | small volume, no custom logic |
| **NotebookLM** | study, research, notes-to-podcast | Google ecosystem only, no API to integrate |
| **OpenAI Assistants API + file_search** | developers wanting managed RAG | less control over chunking/citations, vendor lock-in |
| **Microsoft Copilot Studio** | firms in the M365 ecosystem | licensing, Microsoft-centric integration |

Your own RAG is worth it when you need **control over your data** (sensitive material must not leave your server -- GDPR, NDA), **integration into your own app or API** (exactly what we do here), **custom logic** for chunking/reranking/metadata filters, or **cost control at large volume**. If you only have a few dozen files and no integration, a hosted tool gives you an answer in minutes. For *learning*, building your own is the point -- hosted tools hide the whole process.

---

## 3) Key concepts

- **Embedding** -- text turned into a vector of numbers (typically 1536 or 3072 dimensions) that captures its *meaning*. Texts with similar meaning have nearby vectors. It is deterministic: the same text -> the same vector.
- **Chunk** -- a document split into short passages (~300--800 tokens). Too small loses context ("...and that is why it is illegal" means nothing alone); too large dilutes relevance (the model gets half a page for one sentence).
- **Overlap** -- neighbouring chunks share a little text (~10--20%) so an important sentence is not cut exactly at a chunk boundary.
- **Vector database** -- stores embeddings with metadata (source, position, the original text) and quickly finds the *k nearest* vectors to a query (usually by cosine similarity).
- **Top-k retrieval** -- the query is embedded, then the *k* nearest chunks (typically 3--5) are pulled and passed to the LLM as context.
- **System prompt** -- the standing instruction for how to use the snippets. Typically: *"Answer only from the provided snippets. If the answer is not there, say you do not know."* Without it, the model happily makes things up.
- **Citations** -- showing which file (and which snippet) each answer drew from. Without citations RAG loses half its value -- you cannot verify the source.

---

## 4) Our approach: a RAG smart feature inside your app

Unlike a throwaway demo, we build RAG **as part of the app you already have**, reusing everything from earlier seminars:

- **The vector DB** (Qdrant) joins the app's Docker network, reachable by the backend by service name -- **not** exposed to the internet.
- **The abstraction layer** from seminar 6 gets one new method: `embed()`. Both embeddings and chat go through it, so RAG never touches the OpenAI SDK directly -- and could later be pointed at local models (seminar 7).
- **The UI is your app's own frontend.** The answer appears at `https://<surname>.aibr.cz` -- a text answer with a "Sources" list, or a chatbot whose replies carry sources.

```
Ingestion (once, at startup / after adding a file):
  docs/ ──► parse (PDF, txt, md) ──► chunk (+overlap) ──► embed ──► Qdrant

Query (every question):
  question ──► embed ──► Qdrant top-k ──► prompt (system + snippets + question)
           ──► LLM chat ──► answer + citations, shown in your app
```

> **No new subdomain.** The local-LLM seminar needed `llm.<surname>.aibr.cz` because Open WebUI was a *separate* site. RAG has no separate UI -- the results live inside your app, so it needs no subdomain of its own. (If you ever wanted a standalone RAG chat, you would give it something like `rag.<surname>.aibr.cz`; we do not, on purpose.)

> Embeddings and chat both run through the OpenAI API here -- the path of least resistance. For a fully local RAG (sensitive data), you could later swap in a local embedding model (`bge-m3`, `nomic-embed-text`) and the local chat model from seminar 7, changing only the abstraction layer.

---

## 5) Prepare your documents

On the server in VS Code Remote-SSH, create a `docs/` folder in your repository and drop your files into it:

```bash
mkdir -p ~/<repo>/docs
```

Open `~/<repo>/docs` in the VS Code Explorer and drag your PDF / `.txt` / `.md` files in from your local disk. Good first content: your own study notes, a manual you work with, contracts or reports -- anything where you know what you would ask and can easily check the answer. Keep it to **2--5 files** for the first run.

> **Scanned PDFs.** If a PDF is just an image (a scan with no OCR), the parser gets no text out of it. Test by trying to **select and copy** text in a PDF viewer -- if you cannot, it is a scan: run it through OCR (e.g. `ocrmypdf`) or leave it out of the first iteration.
>
> We deliberately handle **only PDF and plaintext** (`.txt`, `.md`). Word, Excel, and HTML would complicate parsing -- leave them for a later iteration.

> **Keep the documents out of Git.** They may be large or sensitive. The prompt below adds `docs/` to `.gitignore` (keeping a `.gitkeep`), so your files live only on the server, never in the repo.

---

## 6) Add Qdrant and an embeddings method to the abstraction layer

Start Claude Code in your repository:

```bash
cd ~/<repo>
claude
```

```text
Add a Qdrant vector database to this app and extend the LLM abstraction layer
with embeddings. Do NOT build the RAG feature yet -- just the foundation.

Check qdrant.tech/documentation and
platform.openai.com/docs/guides/embeddings for current usage; versions and APIs
drift, so verify them.

1. docker-compose.yml: add a `qdrant` service (image qdrant/qdrant), on the same
   Docker network as the backend so the backend reaches it by service name. Do
   NOT publish ports 6333/6334 to the host -- internal only. Persist its data in a
   named volume mounted at /qdrant/storage, and restart: always.

2. Bind-mount ./docs into the backend container read-only (e.g. /app/docs:ro).
   Create the docs/ folder with a .gitkeep, and add docs/ (except .gitkeep) to
   .gitignore -- the documents must never be committed.

3. Extend the existing LLM abstraction layer (from seminar 6) with an embed()
   method that returns an embedding vector for a given text, going through the
   same provider config -- the rest of the app must NOT call the OpenAI SDK
   directly. Read the model from the env: EMBEDDING_MODEL=text-embedding-3-small.

4. Add to .env.example (with comments) and set in the server .env:
   EMBEDDING_MODEL=text-embedding-3-small
   QDRANT_URL=http://qdrant:6333
   RAG_TOP_K=5
   OPENAI_API_KEY and LLM_MODEL already exist from seminar 6 -- reuse them.

5. Add unit tests that MOCK the provider (no real API calls) for embed(). Keep
   every existing test green.

Follow CLAUDE.md (test-driven, lint clean). Update backend/CLAUDE.md with the
Qdrant service and the new embed() method. Do not start containers yet -- I will
review the compose changes first. Then commit and push.
```

Read the `docker-compose.yml` diff -- confirm Qdrant is internal-only and the docs bind-mount is read-only.

---

## 7) Index the documents and build the RAG endpoint

Now the core: parse and embed the docs into Qdrant, and add the backend endpoint that answers a question over them. In the same Claude Code session:

```text
Build the backend RAG capability over the documents in docs/.

INGESTION (a module the backend runs at startup, and can re-run on demand):
- Walk docs/, parse each file: PDF via a well-maintained, permissively licensed
  library (prefer pypdf -- BSD; avoid PyMuPDF, which is AGPL); read .txt/.md
  directly.
- Split text into chunks of ~600 tokens with ~100 tokens overlap.
- Embed each chunk via the abstraction layer's embed() method and upsert into a
  Qdrant collection with metadata: file name, chunk index, and the original chunk
  text.
- Store a content hash per file; if the collection already has a file with the
  same hash, skip it -- do not pay to re-embed unchanged files on restart.
- Log how many files, chunks, and embeddings were processed.

QUERY (a backend endpoint, e.g. POST /api/ask):
- Input: a question (and, for a chat feature, the recent turns).
- Embed the question, retrieve top-RAG_TOP_K nearest chunks from Qdrant, and
  build the prompt: the system instruction + the retrieved snippets (with their
  source file names) + the question. Call the LLM through the abstraction layer.
- Return { answer, sources: [{ file, snippet }] } so the frontend can cite.
- Keep the RAG system prompt in an editable file (e.g.
  backend/prompts/rag_system.md) so I can tune it WITHOUT rebuilding the image.
  Default: answer only from the provided snippets; if the answer is not in them,
  say so plainly instead of guessing.

Add backend tests that mock the provider and Qdrant. Follow CLAUDE.md
(test-driven, lint clean). Update backend/CLAUDE.md (how to add a document and
reindex, where the system prompt lives). Then commit and push.
```

Bring up Qdrant and watch ingestion in the logs:

```bash
docker compose up -d --build
docker compose logs -f backend   # look for: N files, M chunks, K embeddings
```

> A few files index in seconds; a big collection takes minutes. Zero chunks from a PDF almost always means a scanned image with no text (see section 5).

---

## 8) Wire the RAG smart feature into the frontend, and redeploy

Finally, surface it in the app. Pick the shape that matches your project -- a **single-question text field** that shows an answer, or a **chatbot**:

```text
Add the RAG feature to the frontend and connect it to POST /api/ask. Match the
app's existing style and navigation.

Choose the shape based on my project-brief.md smart feature:
- If it is a one-shot answer: a page/section with a question input and a button;
  show the answer, and below it a "Sources" list (file name + snippet) from the
  response. Handle loading and error states.
- If it is a chatbot: a chat panel where each of my messages gets an answer, and
  each answer shows its sources. Keep a short history and pass recent turns to
  /api/ask.

If my brief already defined a document-Q&A smart feature (seminar 6 left it as a
placeholder or a plain LLM call), replace that placeholder with this RAG-backed
version rather than adding a second feature.

Then redeploy so it is live: docker compose up -d --build. Verify at
https://<surname>.aibr.cz that I can ask a question and get an answer WITH
sources. Follow CLAUDE.md (test-driven, lint clean). Update ~/CLAUDE.md
"Deployed applications" with the RAG feature, the Qdrant service, and where docs/
lives. Then commit and push.
```

Open `https://<surname>.aibr.cz`, go to the feature, and ask something you know is in your documents. You should get an answer **and** a citation to the right file.

---

## 9) Test and tune it

Ask across a few situations and watch the sources:

- **A question whose answer you know is in the docs.** Check that the answer is right and the citation points to the correct file -- this is the basic "is retrieval working" test.
- **A question whose answer is *not* in the docs.** A well-tuned model says *"that is not in the provided material."* If it invents an answer instead, tighten the system prompt in `backend/prompts/rag_system.md` (e.g. add *"Never guess. If the answer is not literally in the snippets, say you do not know."*) and restart the backend.
- **The same question two ways** ("what is X" vs "explain X"). Similar chunks should come back; if not, embedding or retrieval has a problem.
- **English and Czech questions** (if you have such docs). `text-embedding-3-small` is multilingual and should link them.
- **Add another PDF** -- drop it in `docs/`, `docker compose restart backend` (or ask Claude Code), and watch the log for how many chunks it produced.

When answers disappoint:

- Check the ingestion log -- did the file parse, and how many chunks? Zero chunks = the parser got no text (usually a scan without OCR).
- Adjust chunking (bigger/smaller chunks and overlap) and compare citation quality. Structured docs (chapters, sections) like splitting on sections; free text is fine with a fixed length.
- Raise `RAG_TOP_K` from 5 to 8--10 if the model gets too little context; lower it if it starts "hallucinating from too many sources."
- Look at the citations: if they are right, retrieval works and the problem is generation; if they are wrong, the problem is retrieval (embedding model, chunks, overlap).

---

## 10) Checkpoint

You are ready for the next seminar when:

- [ ] Qdrant runs in Docker on the app's network (internal only) with persisted storage; the local LLM from seminar 7 is confirmed stopped.
- [ ] Your documents in `docs/` are chunked and embedded into Qdrant, with unchanged files skipped on restart; `docs/` is gitignored.
- [ ] The LLM abstraction layer has an `embed()` method with tests that mock the provider.
- [ ] A RAG smart feature is live at `https://<surname>.aibr.cz` -- ask a question, get an answer **with sources** (text answer or chatbot).
- [ ] The RAG system prompt lives in an editable file you can tune without a rebuild.
- [ ] `~/CLAUDE.md` and `backend/CLAUDE.md` record the RAG stack, how to add a document and reindex, and where the system prompt lives.

You have given your app a memory of your own documents -- private, cited, and behind the same abstraction layer as everything else.
