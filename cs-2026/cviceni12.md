# XII. Přesun aplikace mimo kurzový server -- vlastní VPS nebo Roští, vlastní doména

## Prerekvizity

> Pro toto cvičení potřebujete:
> - Funkční aplikaci nasazenou podle [cvičení 6](cviceni6.md) (Docker + Traefik) na kurzovém VPS `<jmeno>.aibr.cz`
> - GitHub repozitář aplikace, do kterého máte push přístup ze svého počítače
> - Lokální prostředí z [cvičení 1](cviceni1.md) -- Codex CLI, git, SSH klíče

---

## Proč tahle lekce existuje

Po skončení kurzu kurzová infrastruktura zmizí: VPS na Hetzneru pro vás přestane být přístupný a subdoména `*.aibr.cz` se přestane směrovat. Pokud chcete, aby vaše aplikace dál fungovala -- ať už pro vás samotné, pro portfolio, pro reálné uživatele nebo pro pokračování projektu po kurzu -- musíte ji do té doby přesunout.

Cílem této lekce je dostat váš projekt do stavu, kdy ho na **libovolném novém serveru** spustíte jediným `docker compose up -d` a aplikace včetně databáze běží stejně jako teď. Postup je rozdělený do tří částí:

- **Část A** -- připravit repozitář, ať obsahuje vše potřebné (Docker konfigurace, schéma databáze, dokumentace).
- **Část B** -- koupit a nakonfigurovat cílový server. Ukážeme dvě cesty: vlastní VPS (jako v cv6) a managed Roští Stack (pohodlnější, ale méně volný).
- **Část C** -- koupit vlastní doménu a nastavit DNS tak, aby ukazovala na nový server.

### 1) Inventura toho, co máte na kurzovém VPS

Připojte se přes VS Code Remote-SSH na kurzový server a podívejte se, co všechno tam reálně běží:

```bash
ls ~
docker ps
```

V průběhu kurzu mohlo na serveru vzniknout několik nezávislých adresářů:

| Adresář | Z čeho je | Verzováno v gitu? | Kde žijí data |
|---|---|---|---|
| `~/apps/<repo>/` | [cv6](cviceni6.md) -- hlavní aplikace | ano (váš GitHub) | DB kontejner / volume |
| `~/n8n/` | [cv7](cviceni7.md), [cv8](cviceni8.md) | ne (jen lokálně) | `n8n_data` volume, `~/data/contact-form.csv` |
| `~/openclaw/` | [cv9](cviceni9.md) | ne | `~/.openclaw/` |
| `~/local-llm/` | [cv10](cviceni10.md) | ne | `ollama` a `openwebui` volumes |
| `~/rag/` | [cv11](cviceni11.md) | ne (mimo `docs/`) | `qdrant_storage` volume |

**Tato lekce se soustředí na hlavní aplikaci** -- ta je u všech studentů a tvoří jádro projektu. Pro vedlejší služby (n8n, OpenClaw, Ollama, RAG) platí úplně stejný vzor (`git`/scp adresář na nový server -> doplnit `.env` -> `docker compose up -d` -> obnovit volume) -- v závěrečné sekci 13 to shrneme jedním odstavcem.

---

## Část A -- Připravit repozitář na přesun

### 2) Audit Docker konfigurace a push do GitHubu

Připojte se na kurzový server, otevřete složku `~/apps/<repo>` a v ní spusťte Codex:

```bash
cd ~/apps/<repo>
codex
```

Zadejte následující prompt:

```
Připrav tenhle repozitář na to, aby se dal nasadit na úplně novém serveru
jediným `docker compose up -d`. Konkrétně:

1. Projdi pracovní strom a ujisti se, že jsou v gitu všechny soubory
   potřebné k nasazení:
   - Dockerfile(y) pro frontend i backend
   - docker-compose.yml v kořeni
   - Traefik labels a případnou síťovou konfiguraci
   - nginx.conf nebo jiné servírovací konfigurace
   - migrace databáze a init skripty (pokud existují)
   - .dockerignore soubory
   - AGENTS.md (pokud existuje)

2. Ověř, že soubor .env NENÍ v gitu (musí být v .gitignore).
   Zkontroluj .env.example -- musí obsahovat všechny proměnné, které
   se reálně používají v .env, ale s prázdnými hodnotami a komentáři,
   co kam patří. Pokud .env.example chybí nebo je neúplný, doplň ho.
   Obsah .env při tom NEČTI a NEZOBRAZUJ -- porovnávej jen seznamy klíčů.

3. Do README.md doplň sekci "Spuštění na vlastním serveru" se čtyřmi kroky:
   - naklonovat repozitář
   - zkopírovat .env.example na .env a vyplnit hodnoty
   - `docker compose up -d`
   - otevřít aplikaci v prohlížeči

4. Pokud něco chybí (Dockerfile, docker-compose.yml, .env.example),
   řekni mi to a navrhni, jak to doplnit.

5. Vše commitni popisnou zprávou a pushni na GitHub.
```

> **Poznámka:** Codex tady záměrně dostává cíl, ne seznam příkazů -- zná tech stack z `AGENTS.md` a ze zdrojového kódu a sám doplní, co je v projektu specifické (např. že frontend potřebuje `nginx.conf`, nebo že backend má samostatné `prisma/` se schématem).

Po dokončení si rychle proletěte commit v GitHub UI -- `.env` tam nesmí být, `.env.example` naopak ano. Pokud jste si přidávali do `.env` něco navíc oproti `.env.example`, doplňte to ručně do šablony.

### 3) Záloha databáze -- ať se obnoví sama při prvním startu

Tohle je nejdůležitější krok celé migrace. Databáze žije uvnitř Docker volume na kurzovém VPS; při přesunu na nový server se ten volume neporuší, ale **nepřesune** -- nový server prostě nemá žádná data. Musíme zařídit, aby si je aplikace při prvním startu sama postavila.

Různé projekty mají různé databáze -- někdo má Postgres v kontejneru, někdo SQLite soubor, někdo externí Supabase, někdo databázi vůbec. Následující prompt je formulovaný tak, aby si Codex sám zjistil, co váš projekt používá, a udělal to správně:

```
Projdi docker-compose.yml, .env(.example) a backend kód a zjisti,
jakou databázi tahle aplikace používá (Postgres/MySQL v kontejneru,
SQLite soubor, externí služba jako Supabase nebo Firebase, nebo žádná).
Pak zařiď, aby se databáze dala na novém serveru obnovit jedním
`docker compose up -d` bez ručních kroků:

1. Pokud projekt používá migrace (Prisma, Drizzle, TypeORM, Sequelize,
   Alembic, Django, Flyway, ...), zařiď, aby se spouštěly automaticky
   při startu kontejneru -- typicky entrypoint nebo `command:`,
   který nejdřív spustí migraci a pak teprve server.

2. Pokud schéma vzniklo ručně bez migrací, exportuj aktuální schéma
   plus minimální seed data do `db/init.sql` v repozitáři.
   Postgres kontejner ho automaticky spustí, pokud ho namountuješ
   do `/docker-entrypoint-initdb.d/`. Doplň to do docker-compose.yml.

3. Pokud je DB v souboru (např. SQLite), ulož do repozitáře `db/seed.sqlite`
   (nebo `db/seed.sql` dump) a v README popiš, jak ho aplikace
   načte při prvním startu (typicky entrypoint, který soubor zkopíruje
   na cílové místo, pokud tam ještě není).

4. Pokud je databáze externí (Supabase, Firebase, Neon, ...),
   do README napiš, jak provést export a import a jaké proměnné
   musí být v .env nového prostředí.

5. Pokud aplikace databázi nepoužívá vůbec, jen to zapiš do README
   a hotovo.

6. Aktualizuj AGENTS.md o sekci "Databáze a obnova" s konkrétním
   postupem pro tenhle projekt.

DŮLEŽITÉ:
- NEEXPORTUJ produkční citlivá data uživatelů -- jen schéma
  a anonymizovaný seed (případně malé reprezentativní vzorky).
- .env soubory nikdy nečti ani nezobrazuj.
- Pokud projekt obsahuje skutečná uživatelská data, nahlas to
  a nech mě rozhodnout, jak naložit s exportem.

Až bude hotovo, commitni a pushni.
```

Po doběhnutí promptu se podívejte do repozitáře -- mělo by tam přibýt buď `db/init.sql`, nebo `db/seed.sqlite`, nebo upravený `docker-compose.yml`/`Dockerfile` s entrypointem, který spouští migrace. Otestujte to **ještě na kurzovém serveru** příkazem:

```bash
docker compose down -v   # smaže volumes
docker compose up -d
```

Pokud aplikace naběhne s prázdnou (nebo seedovanou) databází bez chyb, máte vyhráno. Pokud ne, vraťte se ke Codexu s konkrétní chybou z `docker logs`.

> **Varování:** `docker compose down -v` smaže váš lokální volume na kurzovém VPS i s daty. Dělejte to jen v případě, že vám tahle data nestojí za nic -- jsou to vaše testovací data z kurzu, ne produkce.

---

## Část B -- Kam aplikaci přesunout

### 4) Vlastní VPS vs. Roští Stack -- jak si vybrat

Existují dvě rozumné cesty. Liší se hlavně mírou kontroly versus mírou pohodlí:

| | Vlastní VPS | Roští Stack |
|---|---|---|
| Jak to znáte | totéž co kurzový VPS z [cv6](cviceni6.md) | nové, ale jednodušší -- server za vás řeší Roští |
| Co spravujete | celý server stejně jako v [cv6](cviceni6.md) | jen `docker-compose.yml` a hodnoty v `.env` |
| Cena (květen 2026) | od ~100 Kč/měs | od ~117 Kč/měs |
| HTTPS a doména | nakonfigurujete přes Traefik podle [cv6](cviceni6.md) | v ceně, automaticky |
| Migrace z kurzového VPS | zopakujete celé [cv6](cviceni6.md) na novém serveru | jedna úprava `docker-compose.yml` |
| Codex přímo na serveru | ano, stejně jako v kurzu | spíš ne, nastavení se dělá lokálně |
| Pro koho | kdo chce mít kontrolu jako v kurzu, případně si přenést i [n8n](cviceni7.md) nebo [RAG](cviceni11.md) | kdo chce co nejmíň údržby a má jen hlavní aplikaci |

V této lekci popíšeme **obě cesty** -- vyberete si jednu podle toho, jak chcete dál pokračovat. Není problém zkusit i jiné služby (DigitalOcean, Railway, Fly.io a další) -- princip migrace zůstává stejný a Codex vám pomůže s adaptací konfigurace na konkrétní platformu. Nebojte se to konzultovat na cvičení nebo s AI.

---

### 5) Varianta A -- vlastní VPS

#### 5.1) Vybrat poskytovatele

Tři rozumné varianty pro tento kurz (květen 2026, ceny ověřené na ceníkových stránkách poskytovatelů):

| Poskytovatel | Plán | vCPU / RAM / Disk | Cena / měs. | Odkaz |
|---|---|---|---|---|
| Hetzner Cloud (DE/FI) | CX23 | 2 / 4 GB / 40 GB SSD | od ~6€ | <https://www.hetzner.com/cloud/cost-optimized/> |
| Contabo (DE) | Cloud VPS 10 (12měs.) | 4 / 8 GB / 75 GB NVMe | od ~5€ | <https://contabo.com/en/vps/> |
| Vedos (dříve Wedos, CZ) | VPS ON (modulární) | volitelné | od ~300 Kč | <https://vedos.cz/cs/vps-on/> |

> Ceny se hýbou -- Hetzner zdražoval naposledy v dubnu 2026. Před nákupem si otevřete živý ceník v posledním sloupci.

**Upřímné doporučení:** Hetzner Cloud CX23. Cenou srovnatelný s Roští, výkonem na malé Docker projekty bohatě stačí, infrastruktura je identická s tou, kterou znáte z kurzu, a celé cv6 platí beze změny. Contabo je alternativa s víc RAMkou za stejnou cenu, Vedos volte jen pokud explicitně chcete českého poskytovatele s českou podporou (cena je 2--3× vyšší).

#### 5.2) Koupit server a dostat se na něj

Postup je u všech tří poskytovatelů hodně podobný. Pro Hetzner Cloud konkrétně:

1. Účet na <https://console.hetzner.com> -- registrace e-mailem, potvrzení karty.
2. Vytvořit nový **Project** (organizační jednotka, zdarma).
3. Než vytvoříte server, jděte do **Security -> SSH Keys -> Add SSH Key** a vložte svůj **veřejný** SSH klíč z lokálu:

   ```bash
   cat ~/.ssh/id_ed25519.pub
   ```

   Tenhle krok dělali v cv6 lektoři kurzu za vás. Bez něj byste se po vytvoření serveru nedostali přes SSH.

4. **Add Server** -> Location (Nuremberg nebo Helsinki pro nízkou latenci z ČR) -> Image **Ubuntu 24.04 LTS** -> Type **CX23** -> zaškrtnout svůj SSH klíč -> Create & Buy.
5. Server dostane veřejnou IP. Vraťte se k lokálnímu terminálu a přihlaste se:

   ```bash
   ssh root@<IP>
   ```

#### 5.3) Konfigurace serveru -- pokračujte podle cv6

Od tohoto bodu už máte přesně tu samou situaci jako na začátku [cvičení 6](cviceni6.md), sekce 2. Pokračujte **přesně podle něj**:

- aktualizace systému, instalace gitu, SSH klíč pro GitHub
- instalace Node.js, nvm, Codexu, přihlášení
- `~/AGENTS.md` (drobně upravte hostname a vlastní subdoménu, kterou později nastavíte v Části C)
- klonování repozitáře do `~/apps/<repo>`
- instalace Dockeru, Traefik konfigurace, HTTPS, spuštění

Když projedete cv6 sekce 2--12, máte aplikaci běžící. **Jediný rozdíl** oproti kurzu: dosud se Traefik směroval na `*.aibr.cz`, teď to bude vaše vlastní doména z Části C.

#### 5.4) Co cv6 vynechalo a teď je dobré doplnit

Kurzový VPS měl pár věcí předpřipravených, které na vlastním serveru chybí: **firewall** (povolit jen SSH/HTTP/HTTPS), **swap** (záložní paměť pro špičky, ať server neumře při dočasném nedostatku RAM) a **fail2ban** (po několika neúspěšných SSH přihlášeních zablokuje útočníkovu IP). Žádná z nich není kriticky nutná, ale na serveru, který poběží roky bez vás, se to vrátí. Spusťte v Codexu:

```
Nakonfiguruj na tomhle serveru tři základní věci pro dlouhodobý provoz:

1. Firewall (ufw) -- povol jen porty 22 (SSH), 80 (HTTP) a 443 (HTTPS),
   všechno ostatní zakaž. Ověř, že po enable se pořád dostaneš přes SSH.

2. Swap soubor o velikosti 2 GB (pro případ špiček paměti) -- aktivuj
   a přidej do /etc/fstab, ať přežije restart.

3. fail2ban se základním jail pro SSH (ban po pěti neúspěšných pokusech
   za pět minut na hodinu).

Po každém kroku ověř, že služba běží a serveru funguje SSH připojení.
Aktualizuj ~/AGENTS.md o sekce "Firewall", "Swap" a "Fail2ban"
s tím, co je nakonfigurováno.
```

---

### 6) Varianta B -- Roští Stack

[Roští Stack](https://rosti.cz) je český hosting postavený přímo na `docker-compose.yml`. Provozovatel vám dá běhové prostředí, vy mu dáte compose soubor a `.env` -- nemusíte řešit OS, Docker démon ani HTTPS (Roští si vlastní obdobu Traefiku včetně Let's Encrypt řeší samo a nelze ji vypnout). Cena startuje na 97 Kč měsíčně bez DPH (~117 Kč s DPH); pro Stacky není free trial, ale Roští má trvale zdarma sdílenou DB službu s limity. Oficiální dokumentace: <https://docs.rosti.cz/cs/stacks/quickstart/>.

#### 6.1) Účet a první Stack

1. Registrace na <https://admin.rosti.cz>.
2. V admin panelu vytvořte nový **Stack**. Dostanete:
   - automatickou subdoménu typu `<nazev-stacku>-<id>.rostiapp.cz` s platným HTTPS
   - **Compose** tab -- editor `docker-compose.yml` a `.env` přímo v prohlížeči (samostatný "Config" tab Roští nemá -- `.env` se edituje tady jako další soubor)
   - **Info / System / Přístup / Proxy** taby -- stav, SSH/web terminál, přihlašovací údaje, vlastní domény
   - **Registry** tab -- pokud potřebujete pull z private registry (jinak veřejné image z Docker Hubu fungují bez konfigurace)

#### 6.2) Instalace `rosticli` lokálně

`rosticli` je oficiální CLI pro deploy z lokálu (nebo z kurzového VPS přes SSH). V lokálním terminálu spusťte Codex a zadejte:

```
Nainstaluj `rosticli` podle aktuálního návodu z docs.rosti.cz.
Po instalaci se přihlas (`rosticli login`) -- na ověření použij
přihlašovací údaje, které mám u Roští -- a vypiš mé Stacky,
ať vidím, že to funguje.
```

> Konkrétní instalační příkaz (typicky `curl ... | sh`) si Codex načte z aktuální dokumentace -- záměrně ho tady nevypisujeme, protože se mění s každým release.

#### 6.3) Adaptace `docker-compose.yml` pro Roští

Vaše `docker-compose.yml` z cv6 obsahuje Traefik a Let's Encrypt -- na Roští to ale není potřeba, dokonce to vadí (Roští má vlastní vestavěnou reverse proxy). V repozitáři aplikace si vytvořte větev `rosti`, ať si zachováte funkční Hetzner verzi v `main`:

```bash
git checkout -b rosti
```

V Codexu zadejte:

```
Připrav docker-compose.yml a Dockerfile(y) pro nasazení na Roští Stack
podle docs.rosti.cz/cs/stacks/quickstart/. Konkrétně:

1. Odstraň službu `traefik` a všechny Traefik labels (`traefik.*`)
   ze služeb frontend i backend. Roští má vlastní vestavěnou reverse
   proxy s HTTPS, kterou nelze vypnout.

2. Hlavní web službu zveřejni přes `ports: "80:<port-aplikace>"`
   (Roští posílá veřejný provoz na port 80 dovnitř kontejneru).
   NEPOUŽÍVEJ `expose:` místo `ports:` -- na Roští to nestačí.

3. Každá služba musí mít `restart: unless-stopped`, jinak nenastartuje
   po restartu Stacku. Image hlavní deployované služby pojmenuj přesně
   `localhost/app:latest` -- `rosticli stacks push` ji pod tímto
   jménem lokálně sestaví a nahraje.

4. Persistent data drž bind-mountem do adresáře pod `/srv/stack/`
   (typicky `/srv/stack/data/...`) -- Roští očekává všechna data tady
   a named volumes / bind-mounty mimo `/srv/stack` nepovoluje.

5. NEPOUŽÍVEJ `privileged: true` ani `network_mode: host`
   -- managed prostředí je nepustí.

6. .env proměnné nech v root `.env`, ale do gitu commitni jen
   `.env.example`. Skutečné hodnoty doplníme až na Stacku
   (v Compose tabu jako další soubor vedle docker-compose.yml,
   nebo přes SSH).

7. Commitni do aktuální větve `rosti` (NE do `main`).
```

Po commitu si Codex nechte vyhodit krátký diff oproti `main`, ať vidíte, co se přesně změnilo -- typicky jde o smazání Traefik služby a labels, doplnění `restart:`, přejmenování image a přepis cest na `/srv/stack/...`.

#### 6.4) První deploy

V repozitáři aplikace na větvi `rosti` spusťte Codex:

```
Nahraj aktuální stav repozitáře jako image do Roští Stacku
pomocí `rosticli stacks push`. Použij Stack, který se jmenuje
`<jmeno-stacku>` (zjisti si ho příkazem `rosticli stacks list`).

Po nahrání:
1. Ověř, že Stack běží přes `rosticli stacks info`.
2. Otevři automatickou Roští subdoménu a zkontroluj, že aplikace
   odpovídá HTTP 200.
3. Vypiš výslednou URL a aktualizuj ~/AGENTS.md (pokud existuje)
   o sekci "Roští Stack" -- název stacku, URL, branch.
```

`.env` proměnné (OpenAI klíč, DB heslo, ...) doplňte buď v Compose tabu v `admin.rosti.cz` (kde `.env` editujete jako další soubor vedle `docker-compose.yml`), nebo SSH připojením přes Přístup tab; po uložení Stack přes Restart v Info tabu načte nové hodnoty. Logy najdete přes web terminál v System tabu nebo `rosticli stacks ssh` + `docker compose logs`.

Vlastní doménu místo `*.rostiapp.cz` napojíte v Části C, sekce 11.

---

## Část C -- Vlastní doména

### 7) Pojmy, které potřebujete znát

Pár termínů, ať dál víte, o čem mluvíme:

- **Registr** -- centrální správce TLD (pro `.cz` je to [CZ.NIC](https://www.nic.cz)). Vy s ním přímo nejednáte.
- **Registrátor** -- firma, která domény prodává koncovým zákazníkům (Vedos, Forpsi, Active24, Subreg...). U něj nakupujete a u něj typicky i spravujete DNS.
- **DNS hosting** -- služba, která hostí vaši DNS zónu (= sadu záznamů). U českých registrátorů obvykle zdarma jako součást domény.
- **A záznam** -- mapuje název na IPv4 adresu (`mojedoména.cz -> 1.2.3.4`).
- **AAAA záznam** -- totéž pro IPv6. Pro tenhle kurz nepotřebujete.
- **CNAME záznam** -- mapuje název na jiný název (`www.mojedoména.cz -> mojedoména.cz`). Hodí se pro Roští delegaci nebo CDN.
- **TTL** -- jak dlouho mají DNS resolvery cachovat odpověď. Nízké TTL (300 s) = rychlé propsání změn, vyšší zátěž. Vyšší TTL (3600 s a víc) = výchozí, pomalejší propsání.
- **Propagace** -- doba, než se změna DNS rozšíří všemi resolvery. V praxi 15 minut až 24 hodin.

### 8) Český registrátor -- srovnání (květen 2026)

Ceny ověřené na ceníkových stránkách v květnu 2026, bez DPH, za jeden rok:

| Registrátor | .cz první rok | .cz obnova | DNS hosting | Kde nastavit DNS záznamy | Odkaz |
|---|---|---|---|---|---|
| **Vedos** (dříve Wedos) | **160 Kč** | **160 Kč** (závazek "cena nikdy neporoste") | zdarma | Klientská zóna -> Domény -> moje doména -> DNS záznamy | <https://vedos.cz/cs/domeny/cz/> |
| Forpsi | 170 Kč | 199 Kč | zdarma jako *f-DNS*, aktivní jen pokud doména používá Forpsi nameservery | <https://admin.forpsi.com> -> Domény -> moje doména -> Editace DNS záznamů | <https://www.forpsi.com/domain/> |
| Active24 | 169 Kč | 359 Kč | zdarma | Zákaznické centrum -> Domény -> moje doména -> Správa DNS | <https://www.active24.cz/domeny> |
| Subreg | 210 Kč | 210 Kč | zdarma | Subreg panel -> Přehled domén -> moje doména -> DNS | <https://subreg.cz/cz/cenik-domen/> |

> **Upřímné doporučení: Vedos.** Nejlevnější, závazek držet cenu, nejpřehlednější DNS UI a poslední roky stabilní. Forpsi je rozumná alternativa, pokud už u nich máte jinou službu.

Hetzner Cloud sice nabízí DNS hosting, ale **doménu `.cz` u něj nekoupíte** (registruje jen `.de`, `.at`, `.com`, `.net`, `.org`, `.info`, `.biz`, `.eu`). Pro `.cz` se nevyhnete českému registrátorovi.

### 9) Nákup domény u Vedosu

Postup je u všech registrátorů velmi podobný, ukážeme si ho na Vedosu:

1. Otevřete <https://vedos.cz> a do vyhledávacího pole napište vysněnou doménu (např. `mojeapp.cz`).
2. Pokud je volná, klikněte na **Objednat**. U `.cz` se ptá:
   - **Držitel** -- fyzická osoba (vyplníte své jméno, adresu, rodné číslo nebo datum narození) nebo právnická (IČO, DIČ, adresa firmy). Údaje musí být pravdivé -- jdou do veřejného registru `whois`.
   - **Kontaktní e-mail** -- na ten přijde potvrzení.
   - **Doba registrace** -- typicky 1 rok, klidně i víc dopředu.
3. **DNS hosting** -- nechte zaškrtnuto (zdarma). Bez něj byste museli DNS hostovat jinde.
4. Zaplaťte kartou nebo bankovním převodem. Karta aktivuje doménu okamžitě, převod během dne.
5. Doména je obvykle do 15 minut aktivní. Můžete ji vidět ve své klientské zóně.

Forpsi, Active24 a Subreg fungují stejně -- jiný vzhled, stejné údaje. Pozor jen u Forpsi: pokud chcete spravovat DNS u nich, musíte u domény nechat **Forpsi nameservery** (výchozí), jinak se v admin panelu DNS editor neaktivuje.

### 10) Nastavit A záznamy

Tohle je krok, kde reálně řeknete internetu "moje doména patří na tenhle server". Postup se liší podle toho, jestli jste šli cestou vlastního VPS (Varianta A) nebo Roští (Varianta B).

#### 10.1) Vlastní VPS -- A záznam na IP

V klientské zóně registrátora otevřete **DNS záznamy** vaší domény a přidejte dva A záznamy:

| Pole | Hodnota pro kořen domény (`mojeapp.cz`) | Hodnota pro `app.mojeapp.cz` |
|---|---|---|
| Typ | `A` | `A` |
| Název | `@` (nebo prázdné, podle UI) | `app` |
| Hodnota / Data | IP serveru z Hetzneru (např. `49.13.x.x`) | tatáž IP |
| TTL | nechte výchozí (typicky 1800--3600 s) | totéž |

Pokud chcete **wildcard** (`*.mojeapp.cz` -> server, aby fungovala libovolná subdoména), přidejte třetí záznam s Názvem `*`. Vedos, Forpsi i Active24 wildcard podporují.

**Konkrétní příklad:** doména `mojeapp.cz` mířící na server s IP `49.13.42.18` vypadá v Klientské zóně Vedosu takto (u Forpsi/Active24/Subreg jsou stejná políčka, jen jinak rozložená):

| Typ | Název | Hodnota / Data | TTL |
|---|---|---|---|
| A | `@` | `49.13.42.18` | `3600` |
| A | `app` | `49.13.42.18` | `3600` |
| A | `*` | `49.13.42.18` | `3600` |

Po propsání DNS (typicky do hodiny -- ověření v sekci 11) na váš server ukazují `mojeapp.cz`, `app.mojeapp.cz` a díky wildcardu i libovolné `<cokoliv>.mojeapp.cz`.

#### 10.2) Roští -- delegace nebo A záznam

Roští nabízí dvě cesty (obě jsou popsané v <https://docs.rosti.cz/cs/stacks/quickstart/>):

**Možnost A: A záznam na IP load balanceru Roští** -- v admin.rosti.cz najdete IP, kam směrovat. V klientské zóně registrátora pak nastavíte stejný A záznam jako u VPS, jen místo IP serveru použijete IP Roští load balanceru.

**Možnost B: Delegovat nameservery na Roští** -- v registrátorovi přepnete *nameservery* (NS) domény na Roští servery. DNS pak spravujete přímo v Roští panelu a Roští vám hned vydá HTTPS certifikát pro vaši doménu. Pohodlnější, ale ztratíte možnost spravovat ostatní DNS záznamy (např. e-mail) u registrátora.

> **Pozor:** NS servery se u registrátorů mění v jiné sekci než DNS záznamy -- u Vedosu je to "Nastavení DNS serverů", u Forpsi "Změna NS setu". Když změníte NS, **DNS záznamy u registrátora přestanou platit** (přebírá je delegovaná autorita), takže si je tam nastavovat zbytečně.

V Codexu na Roští Stacku (přes `rosticli`) nebo na vašem VPS (v `docker-compose.yml`) si potom nezapomeňte přidat vaši novou doménu do směrování (Traefik labels nebo Roští Compose), jinak server na ni nebude odpovídat -- tomu se věnuje sekce 12.

### 11) Ověření, že DNS funguje

Nejjednodušší kontrola z lokálního terminálu:

```bash
dig mojeapp.cz +short
dig app.mojeapp.cz +short
```

Měla by se vrátit IP, kterou jste nastavili. Pokud se nevrací nic nebo se vrací stará hodnota, počkejte -- propagace trvá od 15 minut do 24 hodin (typicky do hodiny). Online ověření přes [dnschecker.org](https://dnschecker.org) ukáže, jak daleko se změna v různých regionech rozšířila.

Když DNS odpovídá, nechte Codex ověřit i HTTPS:

```
Ověř, že https://mojeapp.cz odpovídá HTTP 200 a má platný HTTPS certifikát
(Let's Encrypt nebo Roští vlastní). Pokud něco selže:
- vypiš relevantní logy (Traefik kontejner u VPS, `rosticli stacks ssh` + `docker compose logs` u Roští)
- ukaž mi, kde je problém a co s tím
```

První HTTPS request po novém DNS záznamu může chvíli trvat -- Traefik (nebo Roští) si v ten moment vyžaduje certifikát od Let's Encrypt. Druhý request už by měl být okamžitý.

---

### 12) Promítnout doménu do aplikace

Nestačí jen DNS -- aplikace musí o nové doméně vědět taky. Typicky se to projeví ve třech místech:

1. **Směrování domény na služby** -- Traefik labels v `docker-compose.yml` (Varianta A) nebo Proxy tab v admin.rosti.cz (Varianta B) musí pokrývat novou doménu vedle staré (`<jmeno>.aibr.cz` a `mojeapp.cz`).
2. **`.env` na serveru** -- proměnné jako `PUBLIC_URL`, `CORS_ORIGIN`, `NEXTAUTH_URL`, OAuth callback URL, webhook URL pro n8n... všechno, co odkazuje na "veřejnou adresu této instalace".
3. **Hardkódované URL v kódu** -- pokud jste si někde nedopatřením napsali `https://<jmeno>.aibr.cz` natvrdo (v JS, v HTML, v dokumentaci), je čas to vyčistit.

Spusťte v Codexu v adresáři aplikace:

```
Najdi v repozitáři všechny výskyty staré subdomény `<jmeno>.aibr.cz`
(nahraď za svou skutečnou) a navrhni, kde má smysl ji nahradit
za novou doménu `mojeapp.cz`. Rozliš:

- konfigurace (docker-compose.yml, Traefik labels, .env.example) -> nahradit
- kód, který čte URL z env proměnných -> nechat (řeší se přes .env)
- dokumentace (README, AGENTS.md) -> aktualizovat na novou doménu
- staré komentáře a TODO -> nech mi rozhodnout, ať nesmažu něco důležitého

Ukaž mi diff k odsouhlasení, teprve potom commitni.
```

Po commitu a pushi (na VPS) nebo `rosticli stacks push` (na Roští) by aplikace měla být dostupná na `https://mojeapp.cz` se stejným chováním jako na staré subdoméně.

---

## Shrnutí a co s vedlejšími službami

### 13) Checklist přesunu

Po dokončení celé lekce máte:

1. Repozitář na GitHubu obsahuje **vše potřebné** k nasazení (Docker konfigurace, `.env.example`, init schéma DB).
2. Databáze se na novém serveru postaví sama při prvním `docker compose up -d` (přes migrace nebo `init.sql`/seed).
3. Vlastní VPS (Hetzner CX23) nebo Roští Stack s běžící aplikací.
4. Vlastní `.cz` doménu od českého registrátora.
5. DNS A záznam (nebo NS delegaci) ukazující na nový server.
6. Aplikaci dostupnou na vlastní doméně přes HTTPS s platným certifikátem.

### 14) Vedlejší služby (n8n, OpenClaw, Ollama, RAG)

Pro vedlejší adresáře z kurzového VPS (`~/n8n/`, `~/openclaw/`, `~/local-llm/`, `~/rag/`) platí **úplně stejný vzor** jako pro hlavní aplikaci, jen je nezveřejňujete přes git:

1. Adresář (`docker-compose.yml`, `.env`, případné konfigurace) zkopírujte přes `scp -r` nebo `rsync` z kurzového VPS na nový server.
2. Data z Docker volumes pomůže přenést Codex -- na starém serveru spusťte:

   ```
   Přenes Docker volume `<jmeno-volume>` z tohohle serveru na nový server,
   kam mám SSH přístup na `root@<IP>`. Postup:

   1. Volume zazálohuj do tar archivu pomocí pomocného alpine kontejneru
      (`docker run --rm` se starým volume přimountovaným na `/data`
      a aktuálním adresářem na `/backup`).
   2. Hotový `.tar.gz` přenes na nový server přes `scp`.
   3. Tam vytvoř volume stejného jména a stejným způsobem (alpine + tar)
      do něj obsah archivu rozbal.
   4. Po dokončení smaž lokální `.tar.gz` a ověř, že `docker volume inspect
      <jmeno-volume>` na novém serveru ukazuje rozumnou velikost.
   ```
3. Spusťte `docker compose up -d` v daném adresáři.
4. U n8n upravte webhook URL na novou doménu (Část C, sekce 12).
5. U RAG ([cv11](cviceni11.md)) stačí překopírovat `~/rag/docs/`, ingest si je při startu sám zaindexuje znovu.
6. U OpenClaw ([cv9](cviceni9.md)) přenesete `~/.openclaw/` a `~/openclaw/.env` -- jinak je to samostatný kontejner bez stavu závislého na okolí.

Aplikace teď žije nezávisle na kurzu. Tím jste z výukového projektu udělali samostatně provozovatelný produkt -- gratuluji.
