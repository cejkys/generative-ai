# Generativní AI – předmět AI Bridge na KII PEF ČZU

Stručné shrnutí jednotlivých cvičení – důležité příkazy, šablony promptů a osnova cvičení v minimalistické podobě. Opravy a doplnění formou issues vítány.

> **Jazykové verze / Language versions:** česká cvičení jsou ve složce [`cs-2026/`](cs-2026/), anglická (aktualizovaná) verze vzniká ve složce [`en-2026/`](en-2026/) — začíná souborem [`seminar_1.md`](en-2026/seminar_1.md).

## Obsah

1. [Příprava prostředí, principy generativní AI](cs-2026/cviceni1.md) -- nastavení nástrojů a prostředí
2. [Vibe-coding: výběr projektu, architektura a vývoj](cs-2026/cviceni2.md) -- popis projektu, frontend v Lovable, iterativní implementace v Codexu
3. [Prompt engineering, context engineering](cs-2026/cviceni3.md) -- techniky efektivní komunikace s AI, práce s kontextem
4. [Integrace LLM API a chatbot](cs-2026/cviceni4.md) -- abstrakční vrstva pro LLM, OpenAI API, implementace chatbotu
5. [Praktická práce s LLM API](cs-2026/cviceni5.md) -- interaktivní zkoušení OpenAI API endpointů přes Swagger UI
6. [Nasazení aplikace -- Docker na VPS](cs-2026/cviceni6.md) -- konfigurace serveru, Docker, Traefik, HTTPS, nasazení na subdoménu
7. [Úvod do n8n, instalace a první workflow](cs-2026/cviceni7.md) -- VS Code Remote-SSH, instalace n8n v Dockeru vedle aplikace, první test workflow
8. [n8n workflows, integrace s aplikací a MCP servery](cs-2026/cviceni8.md) -- ukázkové workflows, kontaktní formulář napojený na n8n přes Codex, third-party MCP server
9. [Vlastní MCP server a osobní AI agenti](cs-2026/cviceni9.md) -- vlastní MCP, instalace OpenClaw na VPS, propojení s Telegramem, alternativy
10. [Vlastní AI model na serveru](cs-2026/cviceni10.md) -- výběr modelu z Hugging Face, lokální nasazení Ollama + Open WebUI na VPS
11. [Vlastní RAG systém s vektorovou databází](cs-2026/cviceni11.md) -- Qdrant + Chainlit + OpenAI embeddings na VPS, vlastní dokumenty s citacemi
12. [Přesun aplikace mimo kurzový server](cs-2026/cviceni12.md) -- git/DB sync, nákup vlastního VPS (Hetzner/Contabo/Vedos) nebo Roští Stacku, koupě .cz domény a nastavení DNS u českých registrátorů

## Ukázkový projekt

Během cvičení tvořím projekt Dayvoice, aplikaci pro hlasové poznámky s automatickým AI přepisem, chytrým shrnutím a denními přehledy. Najdete ji na [github.com/pesout/dayvoice](https://github.com/pesout/dayvoice).

## Přednášky (Alžběta Pokorná)

[github.com/Alzpeta/AIBR_Prednasky](https://github.com/Alzpeta/AIBR_Prednasky)

## Další materiály (Martin Čejka)

- Právní přehled -- [https://aibridge.pef.czu.cz/law](https://aibridge.pef.czu.cz/law) (přístup pouze s heslem)
- Provoz aplikace -- [Playbook pro provoz webové aplikace](data/provoz.md)
- Generování prezentací -- [Instrukce pro agenta pro generování prezentace z repozitáře](data/presentations.md)
