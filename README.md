# Generativní AI – předmět AI Bridge na KII PEF ČZU

Stručné shrnutí jednotlivých cvičení – důležité příkazy, šablony promptů a osnova cvičení v minimalistické podobě. Doplněno o materiály k přednáškám. Opravy a doplnění formou issues vítány.

> **Jazykové verze / Language versions:** česká cvičení jsou ve složce [`cviceni/`](cviceni/), anglická (aktualizovaná) verze ve složce [`seminars/`](seminars/) — začíná souborem [`seminar_1.md`](seminars/seminar_1.md). Přednášky jsou v [`prednasky/`](prednasky/) (česky) a [`lectures/`](lectures/) (anglicky).

## Obsah cvičení

1. [Příprava prostředí, principy generativní AI](cviceni/cviceni1.md) -- nastavení nástrojů a prostředí
2. [Vibe-coding: výběr projektu, architektura a vývoj](cviceni/cviceni2.md) -- popis projektu, frontend v Lovable, iterativní implementace v Codexu
3. [Prompt engineering, context engineering](cviceni/cviceni3.md) -- techniky efektivní komunikace s AI, práce s kontextem
4. [Integrace LLM API a chatbot](cviceni/cviceni4.md) -- abstrakční vrstva pro LLM, OpenAI API, implementace chatbotu
5. [Praktická práce s LLM API](cviceni/cviceni5.md) -- interaktivní zkoušení OpenAI API endpointů přes Swagger UI
6. [Nasazení aplikace -- Docker na VPS](cviceni/cviceni6.md) -- konfigurace serveru, Docker, Traefik, HTTPS, nasazení na subdoménu
7. [Úvod do n8n, instalace a první workflow](cviceni/cviceni7.md) -- VS Code Remote-SSH, instalace n8n v Dockeru vedle aplikace, první test workflow
8. [n8n workflows, integrace s aplikací a MCP servery](cviceni/cviceni8.md) -- ukázkové workflows, kontaktní formulář napojený na n8n přes Codex, third-party MCP server
9. [Vlastní MCP server a osobní AI agenti](cviceni/cviceni9.md) -- vlastní MCP, instalace OpenClaw na VPS, propojení s Telegramem, alternativy
10. [Vlastní AI model na serveru](cviceni/cviceni10.md) -- výběr modelu z Hugging Face, lokální nasazení Ollama + Open WebUI na VPS
11. [Vlastní RAG systém s vektorovou databází](cviceni/cviceni11.md) -- Qdrant + Chainlit + OpenAI embeddings na VPS, vlastní dokumenty s citacemi
12. [Přesun aplikace mimo kurzový server](cviceni/cviceni12.md) -- git/DB sync, nákup vlastního VPS (Hetzner/Contabo/Vedos) nebo Roští Stacku, koupě .cz domény a nastavení DNS u českých registrátorů

## Ukázkový projekt

Během cvičení tvořím projekt Dayvoice, aplikaci pro hlasové poznámky s automatickým AI přepisem, chytrým shrnutím a denními přehledy. Najdete ji na [github.com/pesout/dayvoice](https://github.com/pesout/dayvoice).

## Přednášky (Alžběta Pokorná)

Materiály k přednáškám jsou nově součástí tohoto repozitáře -- česky v [`prednasky/`](prednasky/), anglicky v [`lectures/`](lectures/). Původní repozitář: [github.com/Alzpeta/AIBR_Prednasky](https://github.com/Alzpeta/AIBR_Prednasky).

| Téma | Česky | English |
|---|---|---|
| Úvod do umělé inteligence | -- | [history](lectures/history/history.md) |
| Architektura transformeru | -- | [transformer](lectures/transfomer/transformer.md) |
| Prompt a context engineering | -- | [prompt engineering](lectures/pe/prompt_engineering.md) |
| Funkce moderních LLM systémů | [llm_funkce](prednasky/llm_funkce/llm_funkce.md) | [llm_functions](lectures/llm_functions/llmfunctions.md) |
| LLM API | [llm_api](prednasky/llm_api/llm_api.md) | [api](lectures/api/llm_api.md) |
| Vývoj SW s podporou generativní AI | [vyvoj_sw](prednasky/vyvoj_sw/vyvoj_sw.md) | [llm_sw](lectures/llm_sw/llm_sw_develompment.md) |
| Agentní systémy a AI workflows | [agentni_systemy](prednasky/agentni_systemy/agentni_systemy.md) | [agents](lectures/agents/agents.md) |
| Generování médií | [generovani_medii](prednasky/generovani_medii/generovani_medii.md) | [media](lectures/media/media.md) |
| Evaluace LLM | [evaluace_llm](prednasky/evaluace_llm/evaluace_llm.md) | [evaluace_llm](lectures/evaluace_llm/evaluace_llm.md) |
| LLM infrastruktura | [llm_infrastruktura](prednasky/llm_infrastruktura/llm_infrastruktura.md) | [infrastructure](lectures/infrastructure/infrastructure.md) |
| Provoz aplikace | [provoz_aplikace](prednasky/provoz_aplikace/provoz_aplikace.md) | -- |
| Legislativa | [legislativa](prednasky/legislativa/legislativa.md) | -- |

## Další materiály (Martin Čejka)

- Právní přehled -- [https://aibridge.pef.czu.cz/law](https://aibridge.pef.czu.cz/law) (přístup pouze s heslem)
- Referenční stránky v repozitáři -- [AI Act](cviceni/ai-act/), [české právo](cviceni/czech-law/), [GDPR](cviceni/gdpr/), [NIS2](cviceni/nis2/), [digitální právo EU & ČR](cviceni/law/), [provoz aplikace](cviceni/operations/)
- Provoz aplikace -- [Playbook pro provoz webové aplikace](data/provoz.md)
- Generování prezentací -- [Instrukce pro agenta pro generování prezentace z repozitáře](data/presentations.md)
