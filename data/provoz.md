# Playbook pro stabilní, bezpečný a udržitelný provoz webové aplikace

> **Provoz aplikace · AI agent · VPS · Docker · Traefik**

Tato příručka slouží jako praktický návod pro aplikaci složenou ze dvou repozitářů: **frontend** a **backend**, běžící na VPS s Ubuntu v Docker kontejnerech za Traefikem. Součástí jsou konkrétní prompty pro AI agenta, který má přístup ke kódu, serveru, databázi, kontejnerům a instrukcím v souboru `AGENTS.md`.

| Oblast | Popis |
| --- | --- |
| **Observabilita** | Logování, monitoring, alerty a trasování chyb, aby bylo jasné, co se v aplikaci děje. |
| **Kvalita a bezpečnost** | Unit testy, e2e testy, vulnerability skeny, audit závislostí a report hrozeb. |
| **DevOps** | CI/CD workflow přes GitHub Actions, bezpečné nasazení na server a rollback strategie. |

---

## Obsah

- [Výchozí předpoklady](#výchozí-předpoklady)
- [1. Kvalitní logování aplikace](#1-kvalitní-logování-aplikace)
- [2. Monitorovací systém: Sentry jako výchozí volba](#2-monitorovací-systém-sentry-jako-výchozí-volba)
- [3. Integrace monitorovacího systému s aplikací, logy a alerty](#3-integrace-monitorovacího-systému-s-aplikací-logy-a-alerty)
- [4. Struktura pro unit testy, e2e testy a vulnerability testy](#4-struktura-pro-unit-testy-e2e-testy-a-vulnerability-testy)
- [5. Bezpečnostní analýza aplikace](#5-bezpečnostní-analýza-aplikace)
- [6. Analýza a implementace údržbových skriptů](#6-analýza-a-implementace-údržbových-skriptů)
- [7. DevOps: testování a nasazení po pushi do GitHubu](#7-devops-testování-a-nasazení-po-pushi-do-githubu)
- [8. Kubernetes: princip, související pojmy a proč zde bez promptu](#8-kubernetes-princip-související-pojmy-a-proč-zde-bez-promptu)
- [9. Dokumentace projektu: README, API dokumentace a provozní znalostní báze](#9-dokumentace-projektu-readme-api-dokumentace-a-provozní-znalostní-báze)
- [Závěrečný provozní checklist](#závěrečný-provozní-checklist)

---

## Výchozí předpoklady

Aplikace má oddělený frontend a backend, backend komunikuje s databází a vše běží v kontejnerech na VPS s Ubuntu. Předpokládá se reverzní proxy Traefik, HTTPS přes Let's Encrypt, produkční `docker-compose.yml` nebo podobný deployment soubor a AI agent spuštěný přímo na serveru.

**Prostředí:** `frontend repo` · `backend repo` · `Docker` · `Traefik` · `Ubuntu VPS` · `AGENTS.md`

> ⚠️ **Pozor:** Prompty jsou psané tak, aby agent nejdříve analyzoval aktuální stav. Nemá slepě přepisovat existující řešení, protože část logování, testování nebo CI/CD už může být implementovaná.

---

## 1. Kvalitní logování aplikace

Logování je základní diagnostická vrstva aplikace. Pomáhá zjistit, co se stalo, kdy se to stalo, kterého uživatele nebo requestu se to týkalo a jestli problém vznikl ve frontendu, backendu, databázi, integraci třetí strany nebo infrastruktuře.

Dobré logování není prosté `console.log()`. Produkční logy mají být strukturované, konzistentní, filtrovatelné a bezpečné. Ideálně obsahují úroveň závažnosti, čas, název služby, prostředí, request ID, correlation ID, uživatelský kontext bez citlivých údajů, endpoint, HTTP status, dobu běhu requestu a strojově čitelný JSON formát.

### Proč se implementuje

- Rychlejší hledání chyb v produkci.
- Snazší napojení na monitoring, alerty a incident response.
- Možnost korelovat chyby napříč frontendem, backendem a databází.
- Auditovatelnost důležitých systémových událostí.
- Omezení rizika, že se do logů dostanou hesla, tokeny, cookies nebo osobní údaje.

### Best practices

| Oblast | Doporučení |
| --- | --- |
| Formát | V produkci používat JSON logy, ve vývoji čitelný pretty formát. |
| Úrovně | `trace`, `debug`, `info`, `warn`, `error`, případně `fatal`. |
| Citlivá data | Maskovat Authorization hlavičky, cookies, hesla, refresh tokeny, API klíče a osobní údaje. |
| Korelace | Každému requestu přiřadit `requestId` a propisovat jej do odpovědi i downstream volání. |
| Retence | Nastavit rotaci a limity velikosti logů na úrovni Dockeru i aplikace. |

### Prompt pro AI agenta — *univerzální implementace podle stacku*

```text
Jsi AI agent spuštěný přímo na produkčním/staging serveru. Nejprve si přečti AGENTS.md v obou repozitářích a respektuj všechna pravidla vývoje, testování, bezpečnosti a nasazení.

Úkol: Zajisti kvalitní aplikační logování podle best practices pro celý systém složený z frontend a backend repozitáře.

Postupuj takto:
1. Analyzuj aktuální stack frontendu a backendu. Zjisti framework, runtime, způsob build/deploy, existující logging řešení a konfiguraci kontejnerů.
2. Pokud už je logování implementované, nezdvojuj jej. Vyhodnoť kvalitu vůči best practices a navrhni minimální bezpečné úpravy.
3. Pro backend implementuj strukturované JSON logování vhodnou knihovnou podle stacku:
   - Node.js: preferuj pino nebo winston; pro HTTP middleware použij pino-http nebo ekvivalent.
   - Python: preferuj structlog/loguru nebo standard logging s JSON formatterem.
   - Jiný stack: zvol běžně používanou produkční logging knihovnu pro daný ekosystém.
4. Zaveď úrovně logování přes proměnnou prostředí LOG_LEVEL.
5. Přidej requestId/correlationId pro každý HTTP request. Propisuj jej do response headeru a do všech relevantních logů.
6. Zajisti maskování citlivých údajů: Authorization, Cookie, Set-Cookie, hesla, tokeny, API klíče, refresh tokeny, session ID, osobní údaje.
7. Loguj důležité systémové události: start aplikace, konfigurace prostředí bez tajemství, chyby, výjimky, HTTP requesty, pomalé requesty, neúspěšné přihlášení, bezpečnostně relevantní události.
8. Nepřidávej nadměrné logování citlivých payloadů. Request/response body loguj jen po zvážení a s redakcí citlivých dat.
9. Zkontroluj Docker konfiguraci logů. Nastav rozumný logging driver a rotaci logů, například max-size a max-file, pokud to odpovídá současnému deploymentu.
10. Uprav dokumentaci: README nebo docs/provoz.md popiš log levels, proměnné prostředí, formát logů, příklady filtrování a troubleshootingu.
11. Přidej nebo uprav testy tak, aby ověřily minimálně requestId middleware, redakci citlivých údajů a logování chyb.
12. Spusť testy a build obou repozitářů. Pokud něco selže, oprav příčinu nebo výsledek zdokumentuj.
13. Výsledek shrň do report.md: co bylo nalezeno, co bylo změněno, jaké knihovny byly přidány, jak logy číst a jaká rizika zůstávají.

Důležité:
- Necommituj tajemství.
- Neměň produkční konfiguraci bez zálohy.
- Pokud je potřeba restart kontejnerů, proveď jej bezpečně a ověř healthchecky.
- Preferuj malé, auditovatelné změny.
```

---

## 2. Monitorovací systém: Sentry jako výchozí volba

Monitoring sleduje zdraví aplikace, dostupnost, výjimky, výkonnost a signály, které mohou znamenat incident. Zatímco logy odpovídají na otázku „co se stalo“, monitoring odpovídá na otázky „děje se něco špatného právě teď?“ a „koho máme upozornit?“

Pro tento scénář je jako výchozí monitorovací systém zvolené **Sentry**. Dobře řeší error tracking, performance monitoring, release tracking, source maps pro frontend, alerty, issue grouping a kontext výjimek. Lze jej provozovat jako self-hosted službu v kontejnerech za Traefikem, ale je potřeba počítat s tím, že self-hosted Sentry je provozně těžší než jednoduchá SaaS integrace.

### Alternativy monitoringu

| Nástroj | Popis | Výhody | Nevýhody | Ideální use-case |
| --- | --- | --- | --- | --- |
| **Sentry** | Error tracking, performance monitoring, release tracking a alerting. | Výborný kontext chyb, stacktrace, frontend source maps, issue grouping, integrace s releasy. | Self-hosted varianta má vyšší provozní náročnost a více služeb. | Webové aplikace, kde je klíčové rychle chápat aplikační chyby. |
| **Grafana + Prometheus** | Metriky, dashboardy, alerty, dlouhodobé sledování výkonu. | Silné pro infrastrukturu, kontejnery, HTTP metriky, CPU/RAM, vlastní business metriky. | Není primárně error tracker; stacktrace a kontext chyb řeší hůře. | Serverová infrastruktura, metriky, SLA/SLO dashboardy. |
| **Loki + Grafana** | Centralizované logy napojené do Grafany. | Dobré pro agregaci Docker logů, levnější než plnotextové logovací systémy. | Vyžaduje disciplínu ve strukturovaném logování a konfiguraci pipeline. | Centralizované logy více kontejnerů a služeb. |
| **Uptime Kuma** | Jednoduchý self-hosted uptime monitoring. | Snadná instalace, přehledné UI, rychlé ověření dostupnosti endpointů. | Neřeší hluboké aplikační chyby ani výkonnostní profily. | Malé projekty, kontrola dostupnosti webu, API a healthchecků. |
| **GlitchTip** | Open-source alternativa kompatibilní se Sentry SDK. | Lehčí self-hosted řešení, kompatibilita se Sentry klienty. | Méně funkcí a ekosystému než Sentry. | Menší týmy, které chtějí Sentry-like error tracking s menší náročností. |
| **Better Stack / Datadog / New Relic** | SaaS monitoring, logy, uptime, APM a alerting. | Rychlé zprovoznění, minimální vlastní infrastruktura, profesionální alerting. | Průběžné náklady, data opouští vlastní infrastrukturu. | Produkční aplikace, kde je důležitá jednoduchost provozu a SLA. |

> 💡 **Praktická kombinace pro menší VPS:** Sentry pro chyby a performance, Uptime Kuma pro dostupnost, Docker log rotation pro základní provozní hygienu. Grafana/Prometheus/Loki přidat až ve chvíli, kdy je potřeba hlubší observabilita.

### Prompt pro AI agenta — *instalace self-hosted Sentry za Traefikem*

```text
Jsi AI agent na VPS s Ubuntu. Máš přístup do celého systému, Dockeru, Traefiku a k repozitářům frontend/backend. Nejprve si přečti AGENTS.md a aktuální deployment dokumentaci.

Úkol: Navrhni a implementuj self-hosted Sentry jako monitorovací systém běžící v kontejnerech za Traefikem.

Postup:
1. Zmapuj aktuální stav serveru:
   - docker compose projekty,
   - Traefik konfiguraci,
   - existující sítě,
   - domény a routování,
   - dostupné systémové prostředky CPU/RAM/disk.
2. Ověř, zda už Sentry nebo jiný error tracking neběží. Pokud ano, neinstaluj duplicitně a nejdříve zdokumentuj stav.
3. Navrhni subdoménu pro Sentry, například sentry.example.com. Pokud doména není jasná, připrav konfiguraci s placeholderem a popiš potřebné DNS kroky.
4. Připrav samostatný adresář pro infrastrukturu, například /opt/sentry nebo infrastructure/sentry podle pravidel projektu.
5. Použij oficiální self-hosted Sentry Docker setup nebo stabilní doporučený compose postup. Nepiš tajemství do repozitáře.
6. Vytvoř .env.example s potřebnými proměnnými a bezpečně vygeneruj produkční secrets do serverového .env souboru mimo Git.
7. Napoj Sentry na existující Traefik síť. Přidej labels pro HTTPS routování přes Traefik a Let's Encrypt.
8. Nastav perzistentní volumes pro databáze, event storage a uploady.
9. Nastav zálohování dat Sentry, minimálně dokumentuj co a jak zálohovat.
10. Zajisti, aby Sentry neběželo zbytečně s privilegii root, pokud to zvolený image/setup umožňuje.
11. Nastav rozumné limity logů kontejnerů a healthchecky, pokud jsou podporované.
12. Spusť instalaci nejdříve bezpečně, sleduj logy a ověř dostupnost přes HTTPS.
13. Vytvoř administrační účet pouze interaktivně nebo bezpečným způsobem bez uložení hesla do historie shellu.
14. Do report.md zapiš:
    - kde je Sentry nasazeno,
    - jaké kontejnery běží,
    - jak je zapojen Traefik,
    - jaké env proměnné jsou potřeba,
    - jak provést restart/update/backup,
    - jaká rizika nebo nevyřešené body zůstávají.

Důležité:
- Nepřepisuj existující Traefik konfiguraci bez zálohy.
- Nezveřejňuj Sentry bez HTTPS.
- Nepřidávej secrets do Git repozitáře.
- Pokud server nemá dostatek RAM/disku pro self-hosted Sentry, implementaci zastav, zdokumentuj důvod a navrhni SaaS Sentry nebo GlitchTip jako lehčí alternativu.
```

---

## 3. Integrace monitorovacího systému s aplikací, logy a alerty

Samotná instalace monitoringu nestačí. Aplikace musí posílat relevantní události, výjimky, release informace a kontext. Monitoring má být propojený s logováním tak, aby bylo možné přejít od Sentry issue ke konkrétním request logům.

Klíčové je nastavit `environment`, `release`, `tracesSampleRate`, privacy filtraci, source maps pro frontend a alerty do kanálů, kde je tým skutečně čte: e-mail, Slack, Teams, Discord, Telegram nebo webhook.

### Co integrovat

- Backend SDK pro zachytávání výjimek a performance tracing.
- Frontend SDK pro runtime chyby, route transitions a source maps.
- Release tracking navázaný na Git commit SHA.
- Propojení requestId/correlationId mezi logy a Sentry contextem.
- Alert rules pro nové chyby, regresi, zvýšenou chybovost a kritické endpointy.
- Distribuci alertů do kanálu, který má jasného vlastníka.

### Prompt pro AI agenta — *integrace Sentry do frontendu a backendu*

```text
Jsi AI agent s přístupem ke dvěma repozitářům frontend/backend a k běžícímu serveru. Respektuj AGENTS.md.

Úkol: Integruj Sentry do aplikace a propoj jej s logovacím systémem, releasy a alerty.

Postup:
1. Zjisti stack frontendu a backendu. Najdi vstupní soubory aplikace, error handlery, HTTP middleware, build konfiguraci a deployment pipeline.
2. Ověř, zda už Sentry nebo kompatibilní SDK není implementované. Pokud ano, zhodnoť konfiguraci a uprav jen chybějící části.
3. Přidej Sentry SDK do backendu podle stacku. Zachytávej neošetřené výjimky, HTTP chyby a kritické doménové chyby.
4. Přidej Sentry SDK do frontendu podle frameworku. Nastav zachytávání runtime errorů, unhandled promise rejection a route/navigation kontextu.
5. Nastav env proměnné:
   - SENTRY_DSN,
   - SENTRY_ENVIRONMENT,
   - SENTRY_RELEASE,
   - SENTRY_TRACES_SAMPLE_RATE,
   - případně SENTRY_PROFILES_SAMPLE_RATE.
6. Propoj logování s monitoringem:
   - requestId/correlationId přidej do Sentry scope/contextu,
   - u chyb loguj stejný error id nebo event id,
   - zajisti, aby logy i Sentry event šly dohledat podle requestId.
7. Implementuj filtraci citlivých údajů před odesláním do Sentry:
   - Authorization,
   - cookies,
   - hesla,
   - tokeny,
   - session údaje,
   - osobní údaje tam, kde nejsou nezbytné.
8. Pro frontend nastav upload source maps při produkčním buildu. Source maps nesmí být veřejně dostupné, pokud to projekt nechce.
9. Přidej release identifikátor z Git commit SHA nebo tagu a propisuj jej do frontendu i backendu.
10. Navrhni alert pravidla:
    - nová chyba v produkci,
    - kritická chyba backendu,
    - zvýšená chybovost,
    - opakovaná chyba po releasu,
    - performance threshold pro pomalé endpointy.
11. Pokud má projekt komunikační kanál pro alerty, připrav webhook nebo instrukce pro e-mail/Slack/Teams/Discord/Telegram integraci. Necommituj tokeny.
12. Přidej testovací endpoint nebo bezpečný mechanismus pro ověření Sentry pouze ve staging/development prostředí, ne veřejně v produkci.
13. Spusť testy a build. Ověř, že aplikace startuje, DSN může být vypnutý a bez Sentry konfigurace aplikace nespadne.
14. Do report.md zapiš integraci, env proměnné, alert pravidla, bezpečnostní filtraci, testovací postup a zbývající rizika.

Důležité:
- Sentry nesmí sbírat citlivá data bez důvodu.
- Produkční alerty nemají spamovat. Nastav rozumné prahy a deduplikaci.
- Monitoring musí fungovat i přes Docker/Traefik deployment.
```

---

## 4. Struktura pro unit testy, e2e testy a vulnerability testy

Testy chrání projekt před regresí. Unit testy ověřují malé jednotky logiky, integrační testy ověřují spolupráci částí systému a e2e testy simulují chování uživatele v prohlížeči. Vulnerability testy doplňují kontrolu závislostí, kontejnerů a infrastruktury jako kódu.

V promptu je potřeba počítat s tím, že část testovací infrastruktury už může existovat. Agent má nejprve zjistit stav, potom sjednotit strukturu a doplnit chybějící části. Součástí má být i nasazovací pipeline, aby testy nebyly jen lokální dekorace.

### Doporučená minimální struktura

```text
project-root/
├── frontend/
│   ├── src/
│   ├── tests/
│   │   ├── unit/
│   │   └── e2e/
│   ├── package.json
│   └── playwright.config.*
├── backend/
│   ├── src/
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   └── security/
│   └── package.json / pyproject.toml / requirements.txt
├── infrastructure/
│   ├── docker-compose.yml
│   └── checkov/
├── .github/
│   └── workflows/
│       ├── test.yml
│       └── deploy.yml
└── report.md
```

### Nástroje podle oblasti

| Oblast | Příklady nástrojů | Smysl |
| --- | --- | --- |
| Frontend unit testy | Vitest, Jest, Testing Library | Komponenty, utility, hooks, validace chování UI. |
| Backend unit testy | Jest, Vitest, pytest, unittest | Doménová logika, service layer, validace, error handling. |
| Backend integrační testy | Supertest, pytest + test client, testcontainers | API endpointy, databáze, autentizace, transakce. |
| E2E testy | Playwright, Cypress | Reálné uživatelské scénáře v prohlížeči. |
| Vulnerability/dependency testy | npm audit, pip-audit, safety, osv-scanner, Trivy | Zranitelné balíčky, kontejnery a base images. |
| IaC/security scan | Checkov | Kontrola Dockerfile, docker-compose, Terraformu nebo Kubernetes manifestů. |

### Prompt pro AI agenta — *testovací a security struktura včetně deploymentu*

```text
Jsi AI agent s přístupem k frontend/backend repozitářům, serveru a Docker deploymentu. Respektuj AGENTS.md.

Úkol: Navrhni, implementuj nebo doplň testovací strukturu pro unit testy, integrační testy, e2e testy a vulnerability/IaC testy včetně Checkov. Zajisti, aby testy byly součástí build/deploy procesu.

Postup:
1. Nejdříve analyzuj současný stav:
   - existující testovací frameworky,
   - package scripts / Makefile / task runner,
   - CI/CD workflow,
   - Dockerfile a docker-compose,
   - dokumentaci k testování.
2. Pokud už testy existují, zachovej je a sjednoť strukturu. Nepřepisuj funkční testovací infrastrukturu bez důvodu.
3. Pro frontend:
   - zvol nebo ponech vhodný unit test framework podle stacku,
   - přidej minimální smoke/unit testy pro klíčové komponenty nebo utility,
   - připrav e2e testy pomocí Playwright nebo existujícího frameworku,
   - přidej test script do package.json.
4. Pro backend:
   - zvol nebo ponech vhodný unit test framework podle stacku,
   - přidej testy pro service/domain logiku,
   - přidej integrační testy API endpointů,
   - pokud je potřeba databáze, použij test DB, Docker service nebo testcontainers podle možností projektu.
5. Přidej vulnerability testy:
   - Node.js: npm audit nebo pnpm audit/yarn audit podle package manageru,
   - Python: pip-audit nebo safety podle dependency managementu,
   - kontejnery: Trivy nebo ekvivalent, pokud je vhodné,
   - IaC: Checkov pro Dockerfile, docker-compose, Terraform nebo další konfigurační soubory.
6. Checkov nastav tak, aby běžel nad relevantními adresáři. Pokud některá pravidla dávají falešně pozitivní výsledek, nepoužívej plošné vypnutí; zdokumentuj konkrétní výjimku a důvod.
7. Přidej sjednocené příkazy, například:
   - test:unit,
   - test:integration,
   - test:e2e,
   - test:security,
   - test:all.
8. Přidej nebo uprav CI workflow tak, aby při push/pull requestu běžely:
   - instalace závislostí,
   - lint,
   - unit testy,
   - integrační testy,
   - e2e smoke testy,
   - vulnerability scan,
   - Checkov scan,
   - build Docker images.
9. Nasazení na server nesmí proběhnout, pokud testy selžou.
10. Pokud aktuální aplikace nemá healthcheck endpoint, navrhni a implementuj bezpečný /health nebo /ready endpoint bez úniku citlivých informací.
11. Po implementaci spusť testy lokálně na serveru nebo v CI simulaci, oprav chyby a zapiš výsledky.
12. Do report.md zapiš:
    - existující stav před změnou,
    - přidané nástroje,
    - příkazy pro spuštění,
    - výsledky testů,
    - bezpečnostní nálezy,
    - co zůstává nedořešené.

Důležité:
- Testy musí být deterministické.
- Nepoužívej produkční databázi pro testy.
- Secrets nesmí být v repozitáři.
- Deployment musí být blokovaný při selhání kritických testů.
```

---

## 5. Bezpečnostní analýza aplikace

Bezpečnostní analýza hledá slabá místa v aplikaci, infrastruktuře a provozu. Nejde jen o knihovny se známou CVE, ale také o špatné nastavení autentizace, CORS, cookies, rate limitů, hlaviček, secrets, databázových práv, backupů nebo deployment procesu.

Výstupem má být soubor `report.md`, kde budou nálezy se závažností, dopadem, doporučenou opravou a stavem. Ideálně se používá jednoduchá škála **Critical / High / Medium / Low / Info**.

### Oblasti kontroly

- Autentizace, autorizace a session management.
- CORS, CSRF, cookies, security headers.
- Input validace, SQL/NoSQL injection, command injection, path traversal.
- Rate limiting a ochrana přihlašovacích endpointů.
- Secrets v repozitáři, env souborech, Docker image nebo historii shellu.
- Databázová práva, backupy a síťová dostupnost DB.
- Docker image, root uživatel, capabilities, volumes, síťová izolace.
- Traefik routování, HTTPS, HSTS a veřejně dostupné admin endpointy.
- Závislosti, CVE, zastaralé balíčky a supply-chain rizika.

### Prompt pro AI agenta — *analýza hrozeb a report.md*

```text
Jsi AI agent s přístupem ke kódu, serveru, Dockeru, Traefiku a databázové konfiguraci. Respektuj AGENTS.md.

Úkol: Proveď bezpečnostní analýzu aplikace a všechny nálezy zapiš do report.md.

Postup:
1. Zmapuj architekturu:
   - frontend,
   - backend,
   - databáze,
   - externí služby,
   - Docker kontejnery,
   - Traefik routování,
   - env proměnné bez vypisování tajemství.
2. Projdi autentizaci a autorizaci:
   - login/logout,
   - session/token handling,
   - refresh tokeny,
   - role a oprávnění,
   - ochranu admin endpointů.
3. Zkontroluj bezpečnost HTTP vrstvy:
   - CORS,
   - CSRF,
   - cookies: HttpOnly, Secure, SameSite,
   - Content-Security-Policy,
   - HSTS,
   - X-Frame-Options / frame-ancestors,
   - rate limiting.
4. Zkontroluj vstupy a práci s databází:
   - SQL/NoSQL injection,
   - ORM query patterns,
   - validaci request body/query params,
   - upload souborů,
   - path traversal,
   - command injection.
5. Zkontroluj secrets:
   - .env soubory,
   - Git historii pouze bezpečnými metodami,
   - Docker image build args,
   - CI/CD secrets,
   - logy a reporty.
6. Spusť relevantní security nástroje podle stacku:
   - npm audit / pnpm audit / yarn audit,
   - pip-audit / safety,
   - osv-scanner,
   - Trivy pro kontejnery,
   - Checkov pro Dockerfile/docker-compose/IaC.
7. Zkontroluj Docker a server:
   - běh kontejnerů pod rootem,
   - otevřené porty,
   - volumes,
   - síťovou izolaci,
   - restart policy,
   - healthchecky,
   - log rotation.
8. Zkontroluj Traefik:
   - veřejné routy,
   - HTTPS,
   - middleware,
   - dashboard,
   - basic auth tam, kde je potřeba,
   - omylem vystavené interní služby.
9. Do report.md vytvoř sekce:
   - Executive summary,
   - Scope,
   - Architecture overview,
   - Findings table,
   - Detailed findings,
   - Recommended fixes,
   - Immediate actions,
   - Residual risks.
10. U každého nálezu uveď:
    - ID,
    - severity: Critical/High/Medium/Low/Info,
    - affected component,
    - description,
    - impact,
    - evidence bez tajemství,
    - recommended remediation,
    - status: open/fixed/accepted risk.
11. Pokud najdeš kritický problém, navrhni okamžitou mitigaci. Neprováděj destruktivní změny bez jasného důvodu a zálohy.
12. Pokud provedeš opravy, spusť testy a aktualizuj report.md o stav fixed.

Důležité:
- Nikdy nevypisuj secrets do reportu.
- Nepoužívej agresivní penetrační testy proti produkci.
- Preferuj statickou analýzu, konfiguraci a bezpečné ověření.
- Všechny závěry podlož konkrétním kódem, konfigurací nebo výstupem nástroje.
```

---

## 6. Analýza a implementace údržbových skriptů

Údržbové skripty automatizují opakované provozní úkoly: zálohy databáze, rotaci starých souborů, čištění cache, kontrolu diskového prostoru, obnovu indexů, kontrolu healthchecků nebo pravidelný export reportů. Jejich cílem je snížit riziko ruční chyby a zabránit tichému hromadění provozního dluhu.

Ne každá aplikace potřebuje mnoho skriptů. Nejprve je nutné zjistit, co aplikace skutečně ukládá, jak rychle roste disk, jak se zálohuje databáze a zda existují úlohy, které dnes někdo dělá ručně.

### Typické údržbové skripty

| Skript | Smysl | Poznámka |
| --- | --- | --- |
| `backup-db.sh` | Záloha databáze do timestampovaného dumpu. | Musí mít retenci a ideálně offsite kopii. |
| `restore-db.sh` | Bezpečné obnovení databáze ze zálohy. | Nesmí omylem přepsat produkci bez potvrzení. |
| `cleanup-old-logs.sh` | Úklid starých aplikačních nebo systémových logů. | U Dockeru preferovat log rotation. |
| `check-disk-space.sh` | Upozornění na docházející disk. | Lze napojit na e-mail/webhook. |
| `healthcheck.sh` | Ověření dostupnosti frontend/backend endpointů. | Dobré pro cron nebo externí monitoring. |

### Prompt pro AI agenta — *údržbové skripty a cron/systemd timer*

```text
Jsi AI agent na VPS s přístupem ke kódu, Dockeru, databázi a serveru. Respektuj AGENTS.md.

Úkol: Analyzuj, zda aplikace potřebuje údržbové skripty. Pokud ano, bezpečně je implementuj, zdokumentuj a nasaď na server.

Postup:
1. Zmapuj provozní potřeby aplikace:
   - typ databáze,
   - objem dat,
   - uploadované soubory,
   - cache,
   - logy,
   - temporary soubory,
   - background joby,
   - existující zálohy.
2. Zkontroluj aktuální stav serveru:
   - disk usage,
   - Docker volumes,
   - velikost logů,
   - běžící kontejnery,
   - cron/systemd timers,
   - backup adresáře.
3. Rozhodni, které skripty jsou skutečně potřeba. Nepřidávej zbytečnou automatizaci.
4. Minimálně vyhodnoť potřebu:
   - databázových backupů,
   - retence backupů,
   - obnovovacího skriptu,
   - kontroly diskového prostoru,
   - healthcheck skriptu,
   - úklidu starých dočasných souborů,
   - aktualizace Docker images.
5. Implementuj skripty bezpečně:
   - bash strict mode: set -euo pipefail,
   - bezpečné načítání env proměnných,
   - žádné secrets v kódu,
   - logování průběhu,
   - idempotence,
   - dry-run režim tam, kde dává smysl.
6. Backup skript musí:
   - vytvořit timestampovaný dump,
   - ověřit úspěšné vytvoření,
   - nastavit retenci,
   - nepřepsat starší zálohy,
   - volitelně komprimovat výstup,
   - dokumentovat restore postup.
7. Pokud skripty plánuješ pravidelně spouštět, použij cron nebo systemd timer podle stylu serveru. Zdokumentuj volbu.
8. Přidej monitoring výsledku skriptů:
   - log file,
   - exit code,
   - volitelný webhook/e-mail alert při selhání.
9. Otestuj skripty v bezpečném režimu. Restore test proveď pouze na testovací databázi nebo lokální kopii, nikdy destruktivně na produkci.
10. Do report.md a docs/provoz.md zapiš:
    - jaké skripty byly přidány,
    - kde jsou umístěné,
    - jak se spouští,
    - jak se kontroluje výsledek,
    - jak obnovit databázi,
    - jaká rizika zůstávají.

Důležité:
- Žádný skript nesmí mazat produkční data bez explicitní ochrany.
- Neprováděj update produkčních kontejnerů bez rollback strategie.
- Nezaváděj cron úlohy, které mohou kolidovat s deploymentem nebo špičkou provozu.
```

---

## 7. DevOps: testování a nasazení po pushi do GitHubu

Cílem DevOps části je nastavit proces, ve kterém lokální vývojář pushne změny do GitHubu, GitHub Actions spustí testy, security kontroly a build. Teprve pokud vše projde, proběhne bezpečné nasazení na VPS.

Agent je nyní přímo na serveru, ale cílový stav má být opakovatelný z GitHubu. Server by neměl být místem, kde se ručně patchuje kód bez dohledatelné historie. Nasazení má být reprodukovatelné, auditovatelné a rollbackovatelné.

### Doporučený tok

1. Vývojář udělá změny lokálně.
2. Pushne branch nebo pull request do GitHubu.
3. GitHub Actions spustí lint, testy, vulnerability skeny a build.
4. Po merge do hlavní větve proběhne deployment job.
5. Deployment se připojí na VPS přes SSH nebo použije self-hosted runner.
6. Server stáhne novou verzi, sestaví/pullne image, spustí migrace, restartuje kontejnery a ověří healthcheck.
7. Při selhání se deployment zastaví a ideálně provede rollback.

### GitHub nastavení

- Nastavit branch protection pro hlavní větev.
- Vyžadovat passing checks před merge.
- Uložit secrets do GitHub Actions Secrets, ne do repozitáře.
- Používat deploy key nebo omezený SSH klíč pro deployment.
- Oddělit staging a production prostředí.
- Používat GitHub Environments pro ruční schválení produkčního nasazení, pokud je projekt kritický.

### Prompt pro AI agenta — *CI/CD GitHub Actions + deployment na VPS*

```text
Jsi AI agent na VPS s přístupem k frontend/backend repozitářům, Dockeru, Traefiku a serverové konfiguraci. Respektuj AGENTS.md.

Úkol: Připrav DevOps nastavení v repozitářích a na GitHubu tak, aby po pushi nových změn proběhlo testování a po úspěchu bezpečné nasazení na VPS.

Postup:
1. Zmapuj aktuální stav:
   - Git remote URL,
   - branch strategie,
   - existující GitHub Actions workflow,
   - Dockerfile/docker-compose,
   - deployment scripts,
   - .env a secrets,
   - aktuální způsob ručního nasazení.
2. Navrhni cílový CI/CD tok:
   - pull request: lint + unit + integration + e2e smoke + security scan + build,
   - main branch: stejné kontroly + deployment,
   - production: volitelně ruční approval přes GitHub Environment.
3. V repozitáři vytvoř nebo uprav .github/workflows/test.yml:
   - checkout,
   - setup runtime podle stacku,
   - cache dependencies,
   - instalace závislostí,
   - lint,
   - unit testy,
   - integrační testy,
   - e2e smoke testy,
   - vulnerability scan,
   - Checkov scan,
   - Docker build.
4. Vytvoř nebo uprav .github/workflows/deploy.yml:
   - spouštěj pouze po úspěšných testech a pouze z hlavní větve,
   - použij GitHub Secrets pro SSH_HOST, SSH_USER, SSH_KEY, DEPLOY_PATH a další nutné hodnoty,
   - nepřenášej secrets do logů,
   - proveď deployment přes SSH nebo self-hosted runner podle bezpečnější varianty pro tento server.
5. Na serveru připrav bezpečný deployment skript:
   - git fetch/pull konkrétní větve nebo tagu,
   - build/pull Docker images,
   - databázové migrace bezpečně a idempotentně,
   - docker compose up -d,
   - healthcheck frontend/backend,
   - rollback nebo alespoň zastavení při selhání.
6. Přidej soubor .env.example a dokumentaci všech proměnných. Produkční .env musí zůstat mimo Git.
7. Nastav branch protection doporučení:
   - require pull request,
   - require status checks,
   - block force push,
   - require review podle velikosti týmu.
8. Připrav instrukce pro GitHub Secrets:
   - SSH_HOST,
   - SSH_USER,
   - SSH_PRIVATE_KEY,
   - DEPLOY_PATH,
   - SENTRY_AUTH_TOKEN, pokud se uploadují source maps,
   - další runtime secrets podle aplikace.
9. Přidej release identifikaci:
   - Git SHA do SENTRY_RELEASE,
   - Docker image tag,
   - volitelně changelog.
10. Ověř, že deployment neběží, pokud testy selžou.
11. Po nasazení spusť healthcheck a zapiš výsledek do logu deploymentu.
12. Do report.md zapiš:
    - navržený CI/CD tok,
    - přidané workflow soubory,
    - potřebné GitHub Secrets,
    - serverové kroky,
    - rollback postup,
    - známá rizika.

Důležité:
- Nikdy necommituj privátní SSH klíče, tokeny ani .env s tajemstvími.
- Deploy uživatel na serveru má mít jen minimální nutná oprávnění.
- Produkční deployment by měl být auditovatelný přes GitHub Actions logy.
- Pokud projekt používá dva oddělené repozitáře, rozhodni, zda má každý vlastní workflow, nebo zda bude jeden orchestrace repo. Volbu zdokumentuj.
```

---

## 8. Kubernetes: princip, související pojmy a proč zde bez promptu

Kubernetes je orchestrační platforma pro kontejnery. Řeší plánování kontejnerů na více serverech, samoopravování, škálování, rolling updates, service discovery, konfiguraci, secrets, load balancing a deklarativní správu infrastruktury.

Pro aplikaci běžící jako několik Docker kontejnerů na jedné VPS je Kubernetes často zbytečně složitý. Přidává další vrstvu abstrakce, provozní náročnost, monitoring clusteru, správu síťování, storage, ingress controlleru, RBAC a aktualizací. Pokud projekt nepotřebuje horizontální škálování, vysokou dostupnost přes více nodů nebo komplexní deployment strategii, bývá jednodušší a robustnější zůstat u Docker Compose + Traefik + dobré CI/CD pipeline.

> ⚠️ **Pozor:** Proto zde není prompt pro implementaci Kubernetes. Pro pár běžících kontejnerů na jedné VPS by agent pravděpodobně přidal zbytečnou komplexitu místo reálné provozní hodnoty.

### Základní pojmy

| Pojem | Význam | Analogicky v Docker Compose světě |
| --- | --- | --- |
| **Cluster** | Skupina serverů, na kterých Kubernetes provozuje workloady. | Jedna nebo více VPS, ale bez centrální orchestrace. |
| **Node** | Jeden server v clusteru. | VPS server. |
| **Pod** | Nejmenší jednotka běhu; typicky jeden kontejner nebo úzce svázaná skupina kontejnerů. | Jeden service container v docker-compose. |
| **Deployment** | Deklarace požadovaného počtu replik a strategie aktualizace aplikace. | `docker compose up -d` plus ruční restart/update logika. |
| **Service** | Stabilní síťový endpoint nad jedním nebo více pody. | Docker network alias / service name. |
| **Ingress** | HTTP/HTTPS routování z internetu do služeb v clusteru. | Traefik labels a routery. |
| **Load balancer** | Rozděluje provoz mezi více instancí aplikace nebo serverů. | Traefik může směrovat na více backendů; u jedné VPS je efekt omezený. |
| **ConfigMap** | Konfigurace aplikace bez tajemství. | `.env` nebo konfigurační soubory. |
| **Secret** | Mechanismus pro ukládání citlivých hodnot. | Serverové `.env` soubory, Docker secrets nebo GitHub Secrets. |
| **Horizontal Pod Autoscaler** | Automatické navyšování počtu replik podle metrik. | V Docker Compose se obvykle řeší ručně nebo vůbec. |

### Kdy Kubernetes dává smysl

- Aplikace běží na více serverech a potřebuje vysokou dostupnost.
- Je potřeba horizontální škálování podle zátěže.
- Tým má více služeb, prostředí a deployment strategií.
- Existuje DevOps kapacita na správu clusteru.
- Projekt potřebuje rolling updates, canary release nebo blue-green deployment ve větším měřítku.

### Kdy je lepší Docker Compose

- Jedna VPS, několik kontejnerů, nízký až střední provoz.
- Malý tým bez dedikovaného DevOps správce.
- Prioritou je jednoduchost, rychlost oprav a menší provozní riziko.
- Stačí Traefik, healthchecky, zálohy, monitoring a dobré CI/CD.

---

## 9. Dokumentace projektu: README, API dokumentace a provozní znalostní báze

Dokumentace je provozní i vývojářská pojistka. Snižuje závislost na jednom člověku, zrychluje onboarding, usnadňuje debugging a pomáhá AI agentům i lidem pochopit architekturu, deployment, API kontrakty a bezpečnostní pravidla. Dobrá dokumentace není román; má být aktuální, strukturovaná, dohledatelná a ideálně částečně generovaná z kódu.

V tomto projektu dává smysl minimálně zkontrolovat a vylepšit `README.md` v obou repozitářích, doplnit API dokumentaci backendu, provozní dokumentaci k nasazení a údržbě, dokumentaci env proměnných, bezpečnostní poznámky, testovací instrukce a architektonický přehled.

### Proč se implementuje

- Vývojář rychle pochopí, jak projekt spustit, testovat a nasadit.
- AI agent má lepší kontext a menší riziko destruktivních nebo duplicitních změn.
- API kontrakty jsou čitelné pro frontend, backend, testy i externí integrace.
- Provozní postupy jako backup, restore, rollback nebo incident response nejsou jen v něčí hlavě.
- Dokumentace může být validovaná v CI, takže tolik nezastarává.

### Doporučené typy dokumentace

| Dokument | Obsah | Doporučené nástroje |
| --- | --- | --- |
| **README.md** | Účel projektu, stack, lokální spuštění, testy, build, env proměnné, deployment, odkazy na další docs. | Markdown, markdownlint, doctoc, případně repomix pro kontext. |
| **API dokumentace** | Endpointy, request/response schémata, autentizace, chybové stavy, rate limity, příklady volání. | OpenAPI/Swagger, Scalar, Redoc, Stoplight, FastAPI docs, NestJS Swagger, tsoa, swagger-jsdoc. |
| **Architektura** | Komponenty, datové toky, kontejnery, databáze, externí služby, bezpečnostní hranice. | Mermaid, C4 model, PlantUML, Structurizr Lite. |
| **Provozní dokumentace** | Deploy, rollback, backup, restore, monitoring, alerty, logy, incident postupy. | docs/provoz.md, runbook.md, MkDocs, Docusaurus. |
| **Databázová dokumentace** | Schéma, migrace, vztahy tabulek, zálohování, retenční pravidla. | Prisma docs, dbdiagram.io export, SchemaSpy, Atlas, Drizzle introspection, Mermaid ER diagram. |
| **Vývojářská pravidla** | Konvence, branch strategie, code style, testovací pravidla, bezpečnostní pravidla pro AI agenty. | CONTRIBUTING.md, AGENTS.md, CODEOWNERS, editorconfig, lint pravidla. |

### Best practices pro README

- Začít krátkým popisem: co aplikace dělá a pro koho je.
- Uvést stack a hlavní technologie bez marketingové omáčky.
- Popsat lokální spuštění krok za krokem.
- Přidat tabulku env proměnných s významem, povinností a příkladem bez secrets.
- Uvést příkazy pro testy, lint, build, security scan a e2e testy.
- Popsat deployment a rollback nebo odkázat na provozní dokumentaci.
- Udržet README jako vstupní rozcestník, ne jako skládku všech detailů.

### Best practices pro API dokumentaci

API dokumentace by měla vznikat co nejblíže kódu nebo schématům. Ideální je generovat OpenAPI specifikaci automaticky z backend frameworku, validačních schémat nebo anotací. Tím se snižuje drift mezi realitou a dokumentací.

- Každý endpoint má metodu, cestu, popis, autentizaci a možné status kódy.
- Request a response body mají explicitní schémata.
- Chybové odpovědi mají jednotný formát.
- Dokumentace obsahuje příklady volání.
- OpenAPI JSON/YAML se generuje v CI a může se validovat.
- Veřejná API dokumentace nesmí ukazovat interní nebo admin endpointy bez ochrany.

> 💡 **Pragmatická volba:** README jako rozcestník, `docs/provoz.md` jako runbook, `docs/architecture.md` s Mermaid diagramy a OpenAPI/Swagger nebo Scalar pro backend API. V CI hlídat alespoň markdownlint a validitu OpenAPI souboru.

### Prompt pro AI agenta — *audit a generování dokumentace podle stacku*

```text
Jsi AI agent s přístupem ke dvěma repozitářům frontend/backend, serveru, Docker deploymentu a souborům AGENTS.md. Respektuj všechna pravidla projektu.

Úkol: Proveď audit dokumentace, vylepši README podle best practices a připrav relevantní automaticky generovanou nebo poloautomaticky udržovanou dokumentaci, zejména API dokumentaci backendu.

Postup:
1. Nejprve zmapuj současný stav dokumentace:
   - README.md ve frontend repozitáři,
   - README.md v backend repozitáři,
   - AGENTS.md,
   - docs/ adresáře,
   - OpenAPI/Swagger dokumentaci,
   - deployment dokumentaci,
   - env příklady,
   - testovací instrukce,
   - bezpečnostní a provozní dokumenty.
2. Neodstraňuj existující užitečnou dokumentaci. Nejprve vyhodnoť, co je aktuální, duplicitní, zastaralé nebo chybějící.
3. Vylepši README v každém repozitáři tak, aby obsahovalo:
   - krátký popis účelu projektu,
   - stack a hlavní technologie,
   - architekturu v kontextu frontend/backend/databáze,
   - lokální spuštění,
   - env proměnné formou tabulky bez tajemství,
   - testovací příkazy,
   - lint/build příkazy,
   - security scan příkazy,
   - Docker spuštění,
   - deployment nebo odkaz na provozní dokumentaci,
   - troubleshooting,
   - odkazy na API dokumentaci a další docs.
4. Pokud neexistuje .env.example, vytvoř jej pro frontend i backend. Uveď jen bezpečné placeholdery a komentáře.
5. Připrav docs/provoz.md nebo runbook.md s informacemi:
   - kde aplikace běží,
   - jak se nasazuje,
   - jak se restartuje,
   - jak se provádí rollback,
   - kde jsou logy,
   - jak funguje monitoring a alerty,
   - jak se provádí backup a restore,
   - jak spustit údržbové skripty,
   - co dělat při incidentu.
6. Připrav docs/architecture.md:
   - stručný popis komponent,
   - datové toky,
   - externí služby,
   - databázi,
   - Docker/Traefik topologii,
   - Mermaid diagram architektury,
   - bezpečnostní hranice a trust boundaries.
7. Připrav nebo vylepši API dokumentaci backendu podle stacku:
   - Node.js Express/Fastify: použij swagger-jsdoc, zod-to-openapi, tsoa nebo frameworkově vhodné řešení.
   - NestJS: použij @nestjs/swagger.
   - FastAPI: využij vestavěné OpenAPI a /docs, případně uprav metadata a schémata.
   - Django/DRF: použij drf-spectacular nebo ekvivalent.
   - Flask: použij flask-smorest, apispec nebo ekvivalent.
   - Jiný stack: zvol standardní OpenAPI nástroj daného ekosystému.
8. API dokumentace musí obsahovat:
   - endpointy,
   - request schémata,
   - response schémata,
   - autentizaci,
   - chybové odpovědi,
   - příklady,
   - verzi API,
   - kontakt nebo owner informaci, pokud je v projektu běžná.
9. Pokud aplikace používá validační knihovnu jako Zod, Joi, Yup, Pydantic, Marshmallow nebo class-validator, pokus se generovat OpenAPI schémata z těchto zdrojů místo ručního opisování.
10. Přidej možnost exportovat OpenAPI specifikaci do souboru, například docs/openapi.json nebo docs/openapi.yaml.
11. Přidej script do package.json/pyproject/Makefile podle stacku:
    - docs:generate,
    - docs:validate,
    - docs:lint.
12. Přidej validaci dokumentace do CI:
    - markdownlint pro Markdown,
    - OpenAPI validátor pro openapi.json/yaml,
    - kontrolu, že docs:generate doběhne bez chyby.
13. Pokud je vhodné mít webovou dokumentaci, navrhni jednoduché řešení:
    - MkDocs pro obecnou projektovou dokumentaci,
    - Docusaurus pro rozsáhlejší dokumentační web,
    - Redoc nebo Scalar pro API dokumentaci.
    Implementuj pouze tehdy, pokud to nepřidává zbytečnou komplexitu.
14. Zkontroluj, že dokumentace neobsahuje secrets, produkční tokeny, privátní klíče, interní IP adresy, které nemají být veřejné, nebo osobní údaje.
15. Do report.md zapiš:
    - stav dokumentace před změnou,
    - co bylo doplněno,
    - jaké nástroje byly přidány,
    - jak dokumentaci generovat,
    - jak ji validovat,
    - jaké části zůstávají ručně udržované,
    - známá rizika zastarávání dokumentace.
16. Spusť docs:generate, docs:validate, testy a build. Pokud něco selže, oprav příčinu nebo transparentně zapiš výsledek do report.md.

Důležité:
- Dokumentace musí odpovídat skutečnému kódu, ne ideálnímu stavu.
- Nepiš secrets do Markdownu ani do generované API dokumentace.
- Preferuj generování dokumentace z kódu, schémat nebo anotací.
- README má být rozcestník, detailní provozní věci patří do docs/provoz.md.
- Pokud je API dokumentace veřejně dostupná, nesmí odhalovat interní admin endpointy bez ochrany.
```

---

## Závěrečný provozní checklist

Následující seznam pomáhá ověřit, že aplikace není jen „nějak spuštěná“, ale má základní provozní hygienu.

- [ ] Backend i frontend mají strukturované logování.
- [ ] Logy neobsahují secrets ani citlivé údaje.
- [ ] Každý request má requestId/correlationId.
- [ ] Sentry nebo alternativa sbírá výjimky a performance data.
- [ ] Frontend má source maps uploadované bezpečně do monitoringu.
- [ ] Alerty mají jasný kanál a vlastníka.
- [ ] Unit, integration, e2e a security testy běží v CI.
- [ ] Checkov kontroluje relevantní konfigurační soubory.
- [ ] Deployment se zastaví při selhání testů.
- [ ] Produkční secrets nejsou v repozitáři.
- [ ] Existuje `report.md` s bezpečnostními nálezy.
- [ ] Existují zálohy databáze a je popsaný restore postup.
- [ ] Kontejnery mají healthchecky a rozumnou restart policy.
- [ ] Traefik nepouští ven interní služby bez ochrany.
- [ ] Je zdokumentovaný rollback deploymentu.

> 💡 **Pragmatický ideál pro malý až střední projekt:** Docker Compose, Traefik, Sentry, základní uptime monitoring, testy v GitHub Actions, bezpečný deploy skript, zálohy a jasný incident postup. Kubernetes řešit až tehdy, když jednoduchý model začne objektivně narážet na limity.

---

*Tento playbook je určený jako výchozí šablona. Před použitím v konkrétním projektu je nutné nahradit placeholdery, ověřit stack, domény, aktuální deployment a bezpečnostní požadavky projektu.*
