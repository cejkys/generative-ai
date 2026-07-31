# XIII. Digital law for your app: GDPR, the AI Act, NIS2, and Czech rules

You built an app, gave it AI features, deployed it, and hardened it. Now the part every real product needs and most student projects skip: **the law**. This seminar is a practical map of the four legal regimes that touch a small AI-powered web app in the EU and the Czech Republic -- **GDPR** (personal data), the **AI Act** (artificial intelligence), **NIS2** (cybersecurity), and the **Czech national rules** (copyright, liability, consumer, labour). Most of it is background you need to *recognise* when a rule applies; the parts that matter most are the **action plans** -- concrete compliance steps, several of them ready-made prompts for Claude Code.

> **This is not legal advice.** It is an educational overview for developers, current as of mid-2026; laws and deadlines change, and real decisions (a product launch, a public tender, a security incident, cross-border data transfers, deploying high-risk AI) need a lawyer looking at your actual situation.

**Jump to:** [GDPR](#gdpr) · [AI Act](#ai-act) · [NIS2](#nis2) · [Czech law](#czech-law) · [AI at work](#ai-at-work) · [Action plan](#action-plan)

---

## 1) How to use this -- the decision map

Four quick questions tell you which regime you are in. Usually you are in **several at once** -- they layer, they do not replace each other.

| If your app... | ...then start with | Because |
|---|---|---|
| processes **personal data** (accounts, emails, analytics, uploads) | **GDPR** + Czech Act 110/2019 | legal basis, transparency, data-subject rights, breach reporting |
| **uses or builds AI** (a chatbot, generation, scoring) | the **AI Act** | your role (provider/deployer), risk tier, transparency, AI literacy |
| runs a **digital service** at some scale (SaaS, cloud, hosting) | **NIS2** / the Czech Cybersecurity Act | risk management, supply chain, 24h incident reporting, management liability |
| **sells or publishes online** to people in CZ/EU | **Czech national law** | e-commerce disclosures, consumer rights, cookies, copyright, tax |

> A typical course project -- an app with a smart feature that stores user data on a VPS -- is touched by **all four**. The good news: the practical steps overlap heavily, and you already did many of them (HTTPS, secrets in `.env`, logging, a security review) in seminars 5-12.

---

## 2) The four regimes at a glance

| | **GDPR** | **AI Act** | **NIS2** | **Czech national law** |
|---|---|---|---|---|
| **Instrument** | Reg. (EU) 2016/679 | Reg. (EU) 2024/1689 | Dir. (EU) 2022/2555 | national statutes |
| **In force** | since 25 May 2018 | phased: prohibitions Feb 2025, GPAI Aug 2025, high-risk 2026-2027 | CZ Act 264/2025 since 1 Nov 2025 | various |
| **Applies to** | anyone processing personal data | providers & deployers of AI | mid/large digital & critical-sector entities | anyone doing business online in CZ |
| **Max fine** | €20M or 4% of global turnover | €35M or 7% (prohibited practices) | €10M or 2% + **personal management liability** | e.g. ČTÚ up to CZK 50M, ČOI up to CZK 5M |
| **EU body** | EDPB + national DPAs | the AI Office | ENISA + CSIRT network | — |
| **CZ authority** | ÚOOÚ (Czech DPA) | ČTÚ (SPOC), ÚOOÚ, others | **NÚKIB** | ÚOOÚ, ČTÚ, ČOI, NÚKIB, tax authority |

> Two more are on the horizon but **not yet binding obligations** as of mid-2026: **Chat Control / CSAR** (a proposed regulation on detecting child-abuse material in messaging/hosting -- still in negotiation, watch it if you run messaging or hosting) and **copyright of AI-generated content** (shaped by case law and tool terms rather than one statute -- covered under [Czech law](#czech-law) below).

---

## 3) GDPR -- personal data {#gdpr}

**GDPR** governs any processing of **personal data** (anything identifying a person: name, email, IP, uploads, behaviour). You are the **controller** (you decide why and how data is processed); services you use (hosting, Stripe, an email provider, an LLM API) are **processors**. Every processing activity needs a **legal basis** (Art. 6): usually **consent**, **legitimate interest**, or **performance of a contract**. Data subjects have **rights** (access, erasure, portability), and a serious **personal data breach** must be reported to the supervisory authority (in CZ, the **ÚOOÚ**) **within 72 hours**.

The compliance work splits into four categories.

### Consent & transparency (Art. 6, 7)
- A real **cookie/consent banner** -- no pre-ticked boxes, non-essential scripts (analytics, marketing) load *only after* explicit consent.
- A **consent log**: record *when* and *to what* each user consented (timestamp, consent version), so you can prove it.
- A way to **withdraw consent** as easily as it was given (a toggle in profile settings).

### Data-subject rights (Art. 15, 17, 20)
- **Export my data** -- generate a structured JSON/CSV of everything you hold about a user.
- **Right to erasure** -- delete or **anonymise** a user's personal data (keep aggregate analytics; null out or reassign foreign keys instead of breaking integrity).
- Handle manual requests **within 30 days**.

### Security & privacy by design (Art. 25, 32)
- **HTTPS/HSTS** everywhere, **hashed+salted passwords** (Argon2id/bcrypt), **secrets in `.env`** (all done in seminars 5, 6, 12).
- **Data minimisation** -- drop form/DB fields you don't actually need.
- **Redact** personal data and secrets from logs (seminar 12).

### Processors & breaches (Art. 28, 33)
- Keep an **inventory of sub-processors** (hosting, payments, email, LLM APIs) and sign a **Data Processing Agreement (DPA)** with each.
- Publish a **Privacy Policy** listing them and how you use data.
- Have an **Incident Response Plan** for the 72-hour clock.

Two ready-made prompts for **Claude Code** (they read your `CLAUDE.md` / `frontend/CLAUDE.md` / `backend/CLAUDE.md` and change the `frontend/` and `backend/` folders):

```text
Read my CLAUDE.md files. Implement GDPR consent handling in the app.
1. A cookie/consent banner with NO pre-ticked boxes; non-essential scripts
   (analytics, marketing) initialise only AFTER explicit consent, and the choice
   persists per client.
2. A consent log: a DB entity + migration recording user (if any), a hashed IP
   (data minimisation), a precise timestamp, the consent type, and the version/
   hash of the text agreed to, plus an endpoint to write it.
3. A "Privacy" section in the user profile with toggles to withdraw marketing/
   analytics consent, wired so the change actually gates script loading and email
   sending. Follow CLAUDE.md; add tests. Commit and push.
```

```text
Read my CLAUDE.md files. Implement GDPR data-subject rights in the backend and
frontend.
1. "Export my data": a service that aggregates all personal data tied to a user
   across tables into a structured JSON, and a secured "Export my data" button.
2. "Right to be forgotten": do NOT hard-delete if it breaks referential integrity
   -- anonymise instead (remove name/email/IP, keep aggregates, null or reassign
   foreign keys to a "Deleted user"), behind a confirmation dialog.
3. An admin view listing pending manual data/erasure requests, with a visual
   alert as a request nears the 30-day legal deadline. Add tests. Commit and push.
```

---

## 4) The AI Act -- artificial intelligence {#ai-act}

The **AI Act** (Reg. (EU) 2024/1689) is the first horizontal AI law. Two things decide your obligations: **your role** and **your risk tier**.

- **Role.** If you don't train foundation models from scratch, you are almost always a **deployer** (you use/integrate AI) rather than a **provider** -- a much lighter burden. Building on OpenAI/Anthropic APIs = deployer.
- **Risk tiers** (obligations rise with risk):

| Tier | What it is | Your duty |
|---|---|---|
| **Unacceptable** (prohibited, Art. 5) | social scoring, manipulative AI, emotion recognition at work/school, most biometric categorisation | **do not build it** |
| **High-risk** (Annex III) | AI for recruitment, CV screening, employee evaluation, credit, and similar life-affecting decisions | risk-management system, logging, human oversight, technical documentation, conformity assessment |
| **Limited risk** (Art. 50) | chatbots, and systems that generate text/image/audio/video | **transparency**: tell users they're talking to AI; **label** AI-generated/deepfake content |
| **Minimal risk** | internal copilots, code assistants, translators, spam filters | no formal duties -- but AI-literacy + an internal policy are recommended |

Two duties apply broadly and start early:
- **AI literacy (Art. 4)** -- since **Feb 2025**, providers *and* deployers must ensure staff who use AI have adequate training (hallucination/bias risks, prompt-injection awareness, what not to paste into public tools).
- **Transparency (Art. 50)** -- users must know when they interact with AI, and synthetic/deepfake content must be labelled.

> A typical course app is **limited risk** (a chatbot or a generator) or **minimal risk** (internal tooling). **Avoid accidentally building high-risk**: if you use AI to screen CVs, rank employees, or make binding decisions about people, you're in Annex III territory -- don't, unless you're ready for the full conformity regime.

Action plan for a limited-risk app, as **Claude Code** prompts:

```text
Read my CLAUDE.md files. Add AI Act transparency (Art. 50) to the app.
1. Visibly label every AI-generated message/turn (an "[AI]" tag or icon) so it is
   distinct from human content.
2. Make a new chat's first message state: "Hi, I'm an AI assistant -- responses
   may be generated by AI." Match the existing design system. Commit and push.
```

```text
Read my CLAUDE.md files. Add human oversight (escalation) to the AI feature.
1. Frontend: a discreet "Talk to a human" button in active AI threads.
2. Backend: POST /api/chat/escalate that flips the thread from ai_active to
   human_requested; once in that state, stop auto-sending messages to the LLM,
   show "Connecting you to a person...", and emit a notification (log/webhook).
Commit and push.
```

> If your app lets users' data reach a third-party model, also give them an **opt-out** ("Do not use my data to improve AI models") stored as a flag your LLM service checks before sending -- overlaps with the GDPR consent work above.

---

## 5) NIS2 & the Czech Cybersecurity Act -- cybersecurity {#nis2}

**NIS2** (Dir. (EU) 2022/2555), transposed in the Czech Republic by the **Cybersecurity Act (Act 264/2025)** in force since **1 Nov 2025** and enforced by **NÚKIB**, raises the baseline for cybersecurity of digital and critical-sector organisations. It splits regulated entities into **essential** and **important** ones (by sector, size, and turnover). A tiny student project is usually **out of scope** -- but the moment you are a real SaaS/cloud provider of meaningful size, or a **supplier to a regulated company**, it reaches you (directly, or through your clients' supply-chain audits).

Core obligations:
- **Self-identify** through the NÚKIB portal if you cross the thresholds, and keep an **asset register**.
- **Risk management (Art. 21)**: an ISMS, access control + **MFA**, encryption, secure SDLC, business continuity (backups, DR).
- **Supply-chain security** -- vet the models, APIs, and cloud you depend on; keep an **SBOM/AIBOM**.
- **Management accountability (Art. 20)** -- leadership must approve measures, be trained, and can be **personally liable**.
- **Incident reporting** in stages: **early warning within 24h**, a fuller notification within **72h**, a final report within **one month**.

Much of the technical baseline you built in **seminar 12** (structured logging, secrets management, monitoring, backups) *is* NIS2 hygiene. The AI-specific additions worth a prompt:

```text
Read my CLAUDE.md files. Harden the AI endpoints against prompt injection (a
NIS2 information-security measure).
1. Validation/sanitisation middleware before any user input reaches the LLM.
2. Input-length limits and checks for unexpected content.
3. A system-prompt wrapper that instructs the model to ignore user attempts to
   override instructions.
4. Log attempts flagged as a likely attack. Add tests. Commit and push.
```

```text
Read my CLAUDE.md files. Add rate limiting to protect availability and control
cost (a NIS2 continuity measure; AI endpoints are prone to resource/bill
exhaustion).
1. Rate-limit the backend endpoints that call the LLM, per user or per IP.
2. Return HTTP 429 when exceeded, and handle it gracefully in the frontend.
Commit and push.
```

---

## 6) Czech national law -- copyright, liability, consumers, work {#czech-law}

Beyond the EU regulations, a Czech online business meets a stack of **national statutes**. The ones that bite an AI app:

**Copyright (Act 121/2000, § 5).** In Czech law only a **natural person** can be an author; a pure AI output, without a substantial human creative contribution, is **not protected by copyright** and effectively falls into the **public domain** (anyone may copy it). Practical consequences:
- Your **terms of service** should state plainly that raw AI outputs are not copyright-protected.
- If IP ownership matters, keep a **human creative contribution** and document it (the prompt alone is treated as a mere "idea", not authorship).
- Some enterprise AI tools offer **IP indemnification** (protection if the AI reproduces someone else's protected work); free tools do not.

**Civil liability (Civil Code, Act 89/2012).** If your AI agent causes a client financial loss, ordinary liability applies (e.g. **§ 2914** for harm caused by someone you use to perform an obligation). The startup bears the risk of its automated workflows -- so gate binding/financial AI actions behind a human.

**Trade secrets (Civil Code § 504).** Pasting your proprietary code or internal data into a **public** AI model can forfeit trade-secret status. Bind staff contractually to use only approved/enterprise tools, and prefer a **local model** (seminar 7) for sensitive code.

**Consumer protection (Act 634/1992) & e-commerce.** Selling to consumers adds: clear **labelling of AI-generated** prices/content (no deceptive "dark patterns"); a **14-day right of withdrawal** and **pre-contractual information** (§ 1820 Civil Code); the **"lowest price in 30 days"** rule for discounts (§ 12a); **cookie opt-in** (ZEK § 89) and **opt-in marketing** (Act 480/2004). Tax adds **VAT OSS** once cross-border B2C sales pass **€10,000/year**, and **DAC7** reporting for platforms.

**Employment (Labour Code, Act 262/2006).** No **covert AI monitoring** of employees (§ 316) without a written internal policy; and don't misclassify staff as contractors ("švarcsystém").

Action plan (checklist + two prompts):
- [ ] Publish **Terms of Service** stating AI outputs aren't copyright-protected, plus **limitation-of-liability** clauses (AI "hallucinations", third-party API outages) in B2B contracts.
- [ ] A **Human-in-the-Loop** confirmation for any AI action that is financial or binding.
- [ ] An **internal AI-use policy** (what data may/‑may not go into which tools) -- satisfies the Labour Code transparency angle and protects trade secrets.
- [ ] **Label AI-generated** content/prices shown to consumers.
- [ ] Use a **local/enterprise LLM** for internal work on proprietary code.

```text
Read my CLAUDE.md files. Implement a Human-in-the-Loop step (Civil Code liability)
for AI workflows that take financial or binding actions.
Identify those endpoints/actions; add a confirmation modal in the frontend and a
"waiting_for_approval" state in the DB until the user manually confirms. Commit
and push.
```

```text
Read my CLAUDE.md files. Add clear "Generated by AI" labelling (Czech Consumer
Protection Act) to any recommendation, price, or content produced by an AI agent
-- a visible badge (e.g. a sparkles icon + "Generated by AI") with a tooltip
explaining how it was produced. Match the design system. Commit and push.
```

---

## 7) Using AI safely at work {#ai-at-work}

Because *you* build with AI tools every day, the most immediate compliance surface is your own workflow. Five golden rules distilled from the four regimes:

1. **Approved tools only.** Never use free/personal AI accounts for work data. Free consumer tiers default to **training on your inputs** (opt-out) and give **no contractual guarantees**; enterprise/paid tiers and APIs are contractually protected and don't train on your data. Look for a **DPA**, EU **data residency** / the **Data Privacy Framework** for EU-US transfers, and ideally **Zero Data Retention**.
2. **Protect data.** Don't paste client personal data, secrets, or trade secrets into public models -- once in a training set it's practically unrecoverable (breaking the GDPR right to erasure) and can forfeit trade-secret protection. Apply **data minimisation** even in approved tools.
3. **Verify outputs.** LLMs **hallucinate** -- invented facts, laws, APIs. Every AI-generated answer *and every line of AI-generated code* is untrusted until reviewed and tested (code review, security scan -- seminar 12).
4. **Be transparent.** If AI produced client-facing content, say so (AI Act Art. 50).
5. **Mind bias & autonomy.** Don't let AI make final decisions about people (hiring, evaluation) without human oversight -- that's both high-risk under the AI Act and monitoring-sensitive under the Labour Code.

> **Coding-agent specifics.** Watch three risks when using Claude Code / Copilot: **secret leakage** (open files with API keys can be sent as context -- keep secrets in `.env`, not open editor tabs), **vulnerable code** (LLMs learned from buggy public code -- scan and review, seminar 12), and **licence contamination** (an agent can reproduce GPL-licensed snippets that would infect your codebase -- review provenance of non-trivial generated code).

---

## 8) Your consolidated compliance action plan {#action-plan}

Merge everything above into one prioritised list. Do the **high-risk / low-effort** items first (they're cheap and cover the worst exposure), then the rest.

**Do first (cheap, high impact):**
- [ ] HTTPS/HSTS + hashed passwords + secrets in `.env` (seminars 5, 6, 12).
- [ ] Cookie/consent banner with no pre-ticked boxes; scripts load only after consent.
- [ ] Redact secrets & personal data from logs (seminar 12).
- [ ] AI transparency: label AI messages/content; "you're talking to an AI" notice.
- [ ] Inventory sub-processors (hosting, payments, email, LLM API) and sign **DPAs**; publish a **Privacy Policy**.
- [ ] Approved-tools + internal AI-use policy; verify/scan all AI-generated code.

**Do next (moderate effort):**
- [ ] Consent log + withdraw-consent toggle.
- [ ] Data export + right-to-erasure (anonymisation) + 30-day request handling.
- [ ] Human-in-the-Loop for binding/financial AI actions; a "talk to a human" escalation.
- [ ] Prompt-injection defences + rate limiting on AI endpoints.
- [ ] Terms of Service (AI-output copyright note, liability limits) + consumer AI labelling.
- [ ] Incident Response Plan (GDPR 72h; NIS2 24h/72h/1-month if in scope).

**Assess (do only if it applies to you):**
- [ ] **NIS2 self-identification** via NÚKIB if you cross the size/sector thresholds; asset register, MFA, SBOM/AIBOM, management training.
- [ ] **AI Act high-risk** conformity regime -- only if you truly build Annex III systems (and prefer not to).
- [ ] **VAT OSS / DAC7** once cross-border sales or platform activity cross the thresholds.

> Turn this into a living document: run the **security review** from seminar 12 (`/security-review` + the Fable sweep), keep a `docs/compliance.md`, and re-check when you add a feature that touches personal data, AI output, or money.

---

## 9) Sources & disclaimer

Primary sources: **EUR-Lex** (GDPR 2016/679, AI Act 2024/1689, NIS2 2022/2555), **EDPB** and **ÚOOÚ** (data protection), the EU **AI Office** and **artificialintelligenceact.eu**, **NÚKIB** (`nis2.nukib.cz`), and the Czech statutes on **e-Sbírka** / **Zákony pro lidi** (Acts 121/2000, 89/2012, 634/1992, 262/2006, 264/2025, 480/2004, 127/2005).

> **Reminder:** this seminar is an educational snapshot, **not legal advice**. It gives you enough to recognise which rules apply and to do the obvious engineering right; for anything with real stakes, get qualified legal and security advice on your specific product.
