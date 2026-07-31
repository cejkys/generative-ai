/* law.js — data and interactivity for law.html
   Six digital-law areas: GDPR, AI Act, NIS2, Chat Control (CSAR),
   AI-generated content copyright, Czech national digital law. */

// ---------- DATA ----------
const REGULATIONS = [
    {
        id: 'gdpr',
        name: 'GDPR',
        full: 'Nařízení (EU) 2016/679',
        nick: 'Obecné nařízení o ochraně osobních údajů',
        color: '#10b981',
        type: 'Nařízení EU (přímo použitelné)',
        status: 'effective',
        statusLabel: 'Plně účinné',
        scope: 'Zpracování osobních údajů; teritoriálně i mimo EU (čl. 3)',
        structure: '99 článků, 11 kapitol, 173 recitálů',
        czAct: 'zákon č. 110/2019 Sb.',
        czBody: 'ÚOOÚ',
        euBody: 'EDPB + národní DPA',
        applicationDate: '2018-05-25',
        sanctionsUpperEur: 20_000_000,
        sanctionsUpperPct: 4,
        sanctionsLowerEur: 10_000_000,
        sanctionsLowerPct: 2,
        sanctionsLabel: '20 mil. € / 4 % obratu',
        affectsWebApp: true,
        affectsAI: 'partial',
        criminal: false,
        managementLiability: 'omezeně',
        keyDuties: [
            'Souhlas + transparentnost',
            'Práva subjektu (přístup, výmaz, přenositelnost)',
            'Privacy by design / by default',
            'Záznamy o činnostech (čl. 30)',
            'DPIA u rizikového zpracování',
            'Ohlášení incidentu DPA do 72 h',
            'DPO u systematického monitoringu',
            'DPA s každým zpracovatelem (čl. 28)',
            'SCC/DPF pro přenosy mimo EU'
        ],
        features: {
            obligationsForWebApp: 'yes',
            sanctionsSevere: 'yes',
            extraTerritorial: 'yes',
            cookieRules: 'yes',
            consentRequired: 'yes',
            incidentReporting: 'yes',
            mgmtLiability: 'partial',
            encryptionRules: 'partial',
            transparencyLabel: 'partial',
            supplyChain: 'partial',
            aiSpecific: 'no',
            registrationDuty: 'no',
            criminalSanctions: 'no',
            riskAssessment: 'yes',
            humanOversight: 'partial'
        },
        related: '/gdpr/',
        sources: [
            { name: 'EUR-Lex – plný text', url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj' },
            { name: 'EDPB (pokyny)', url: 'https://www.edpb.europa.eu' },
            { name: 'ÚOOÚ (CZ)', url: 'https://www.uoou.gov.cz' },
            { name: 'Enforcement Tracker', url: 'https://www.enforcementtracker.com' }
        ],
        events: [
            { date: '1995-10-24', type: 'origin', label: 'Směrnice 95/46/ES (předchůdce)' },
            { date: '2012-01-25', type: 'proposal', label: 'Komise předkládá návrh GDPR' },
            { date: '2016-04-14', type: 'adopt', label: 'GDPR schváleno EP' },
            { date: '2016-05-04', type: 'publish', label: 'Publikace v OJ EU' },
            { date: '2016-05-24', type: 'inforce', label: 'GDPR vstupuje v platnost' },
            { date: '2018-05-25', type: 'apply', label: 'Účinnost (konec 2letého přechodu)' },
            { date: '2019-04-24', type: 'cz', label: 'Český adaptační zákon 110/2019 Sb.' },
            { date: '2023-05-22', type: 'enforce', label: 'Meta: rekordní pokuta 1,2 mld. € (přenos do USA)' },
            { date: '2025-05-02', type: 'enforce', label: 'TikTok: pokuta 530 mil. € (přenos EU↔CN)' },
            { date: '2026-01-15', type: 'enforce', label: 'DLA Piper 2026: kumulativně 7,1 mld. € od 2018' }
        ]
    },
    {
        id: 'ai-act',
        name: 'AI Akt',
        full: 'Nařízení (EU) 2024/1689',
        nick: 'Akt o umělé inteligenci',
        color: '#6366f1',
        type: 'Nařízení EU (přímo použitelné)',
        status: 'phased',
        statusLabel: 'Postupná účinnost do 2028',
        scope: 'Poskytovatelé i zavádějící subjekty AI systémů, GPAI modely',
        structure: '113 článků, 13 kapitol, 180 recitálů, 13 příloh',
        czAct: 'Návrh adaptačního zákona (MPO, 2025) — neschválen',
        czBody: 'ČTÚ (SPOC), ČNB, ÚOOÚ, ÚNMZ, ČAS',
        euBody: 'AI Office (DG CNECT) + AI Board',
        applicationDate: '2026-08-02',
        sanctionsUpperEur: 35_000_000,
        sanctionsUpperPct: 7,
        sanctionsLowerEur: 7_500_000,
        sanctionsLowerPct: 1,
        sanctionsLabel: '35 mil. € / 7 % (zakázané praktiky)',
        affectsWebApp: true,
        affectsAI: 'yes',
        criminal: false,
        managementLiability: 'omezeně',
        keyDuties: [
            'Zákazy (čl. 5) — sociální skórování, emoční analýza ve škole/práci…',
            'AI gramotnost (čl. 4) — pro poskytovatele i zavádějící subjekty',
            'Posouzení shody + CE značka + EU databáze',
            'Technická dokumentace (Annex IV)',
            'Logy ≥ 6 měsíců (čl. 12, čl. 26(6))',
            'Lidský dohled (čl. 14)',
            'Transparentnost u chatbotů + watermark (čl. 50)',
            'GPAI dokumentace (Annex XI/XII), copyright policy',
            'Hlášení závažných incidentů (čl. 73)',
            'FRIA u nasazení vysoce rizikových systémů'
        ],
        features: {
            obligationsForWebApp: 'yes',
            sanctionsSevere: 'yes',
            extraTerritorial: 'yes',
            cookieRules: 'no',
            consentRequired: 'partial',
            incidentReporting: 'yes',
            mgmtLiability: 'partial',
            encryptionRules: 'partial',
            transparencyLabel: 'yes',
            supplyChain: 'yes',
            aiSpecific: 'yes',
            registrationDuty: 'yes',
            criminalSanctions: 'no',
            riskAssessment: 'yes',
            humanOversight: 'yes'
        },
        related: '/ai-act/',
        sources: [
            { name: 'EUR-Lex – text', url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj?locale=cs' },
            { name: 'AI Act Service Desk', url: 'https://ai-act-service-desk.ec.europa.eu' },
            { name: 'AI Office (Komise)', url: 'https://digital-strategy.ec.europa.eu/en/policies/ai-office' },
            { name: 'AI Act Explorer (FLI)', url: 'https://artificialintelligenceact.eu' },
            { name: 'GPAI Kodex praxe', url: 'https://code-of-practice.ai' }
        ],
        events: [
            { date: '2018-04-25', type: 'origin', label: 'Sdělení „AI pro Evropu" (COM(2018) 237)' },
            { date: '2019-04-08', type: 'origin', label: 'HLEG — Etické pokyny pro důvěryhodnou AI' },
            { date: '2020-02-19', type: 'origin', label: 'Bílá kniha o AI (rizikový přístup)' },
            { date: '2021-04-21', type: 'proposal', label: 'Návrh AI Aktu (COM(2021) 206)' },
            { date: '2022-11-30', type: 'origin', label: 'Spuštění ChatGPT — zlomový bod' },
            { date: '2022-12-06', type: 'adopt', label: 'Obecný přístup Rady (české předsednictví)' },
            { date: '2023-12-09', type: 'adopt', label: 'Politická dohoda v trialogu' },
            { date: '2024-03-13', type: 'adopt', label: 'EP přijímá text (523:46:49)' },
            { date: '2024-07-12', type: 'publish', label: 'Publikace v OJ EU jako Reg. 2024/1689' },
            { date: '2024-08-01', type: 'inforce', label: 'Vstup v platnost' },
            { date: '2025-02-02', type: 'apply', label: 'Účinnost zákazů (čl. 5) + AI gramotnost (čl. 4)' },
            { date: '2025-05-28', type: 'cz', label: 'Usnesení vlády ČR č. 394/2025 — institucionální gesce' },
            { date: '2025-07-10', type: 'apply', label: 'GPAI Kodex praxe — finální verze' },
            { date: '2025-08-02', type: 'apply', label: 'Účinnost GPAI povinností + sankčního režimu' },
            { date: '2026-05-07', type: 'adopt', label: 'Předběžná dohoda Digital Omnibus on AI' },
            { date: '2026-08-02', type: 'apply', label: 'Plánovaná účinnost pro Annex III (možný posun)' },
            { date: '2027-12-02', type: 'apply', label: 'Účinnost Annex III dle Omnibusu (posun)' },
            { date: '2028-08-02', type: 'apply', label: 'Účinnost Annex I dle Omnibusu' }
        ]
    },
    {
        id: 'nis2',
        name: 'NIS2',
        full: 'Směrnice (EU) 2022/2555',
        nick: 'Kybernetická bezpečnost — síťové a informační systémy',
        color: '#f59e0b',
        type: 'Směrnice EU + český zákon č. 264/2025 Sb.',
        status: 'effective',
        statusLabel: 'Plně účinné v ČR od 1. 11. 2025',
        scope: '18 odvětví; cca 6 000 subjektů v ČR (vs. 400 u NIS1)',
        structure: '46 článků, 9 kapitol, 144 recitálů, 3 přílohy',
        czAct: 'zákon č. 264/2025 Sb. + vyhlášky 334, 408–412/2025 Sb.',
        czBody: 'NÚKIB (GovCERT / Národní CSIRT)',
        euBody: 'ENISA + EU-CyCLONe + CSIRT síť',
        applicationDate: '2025-11-01',
        sanctionsUpperEur: 10_000_000,
        sanctionsUpperPct: 2,
        sanctionsLowerEur: 7_000_000,
        sanctionsLowerPct: 1.4,
        sanctionsLabel: '10 mil. € / 2 % (vyšší režim)',
        affectsWebApp: true,
        affectsAI: 'no',
        criminal: false,
        managementLiability: 'silná (osobní)',
        keyDuties: [
            'Samoidentifikace přes portál NÚKIB do 60 dní',
            'ISMS + politika analýzy rizik (čl. 21)',
            'Bezpečnost dodavatelského řetězce',
            'MFA + šifrování + řízení přístupů',
            'Plán kontinuity (BCP/DRP, RTO/RPO)',
            'Školení vedení + osobní odpovědnost (čl. 20)',
            'Hlášení incidentu: 24h / 72h / 1 měs.',
            'Centralizované logování + segmentace',
            'Bezpečný SDLC (cloud / SaaS)',
            'Stanovený rozsah, evidence aktiv'
        ],
        features: {
            obligationsForWebApp: 'yes',
            sanctionsSevere: 'yes',
            extraTerritorial: 'partial',
            cookieRules: 'no',
            consentRequired: 'no',
            incidentReporting: 'yes',
            mgmtLiability: 'yes',
            encryptionRules: 'yes',
            transparencyLabel: 'no',
            supplyChain: 'yes',
            aiSpecific: 'no',
            registrationDuty: 'yes',
            criminalSanctions: 'partial',
            riskAssessment: 'yes',
            humanOversight: 'partial'
        },
        related: '/nis2/',
        sources: [
            { name: 'EUR-Lex – směrnice', url: 'https://eur-lex.europa.eu/eli/dir/2022/2555/oj' },
            { name: 'ENISA', url: 'https://www.enisa.europa.eu' },
            { name: 'NÚKIB — portál NIS2', url: 'https://nis2.nukib.cz' },
            { name: 'NÚKIB — samoidentifikace', url: 'https://portal.nukib.gov.cz' },
            { name: 'Zákon 264/2025 Sb.', url: 'https://www.zakonyprolidi.cz/cs/2025-264' }
        ],
        events: [
            { date: '2016-07-06', type: 'origin', label: 'NIS1 (2016/1148) přijata' },
            { date: '2020-12-16', type: 'proposal', label: 'Komise navrhuje NIS2' },
            { date: '2022-05-13', type: 'adopt', label: 'Politická dohoda v trialogu' },
            { date: '2022-11-10', type: 'adopt', label: 'EP schvaluje NIS2' },
            { date: '2022-12-14', type: 'publish', label: 'Směrnice 2022/2555 podepsána' },
            { date: '2023-01-16', type: 'inforce', label: 'NIS2 vstupuje v platnost' },
            { date: '2024-10-17', type: 'apply', label: 'Transpoziční lhůta — ČR nestíhá' },
            { date: '2024-10-18', type: 'apply', label: 'NIS2 se aplikuje, NIS1 zrušena' },
            { date: '2024-11-28', type: 'enforce', label: 'Komise zahajuje řízení proti 23 státům (vč. ČR)' },
            { date: '2025-06-26', type: 'cz', label: 'Prezident podepisuje český ZKB 264/2025' },
            { date: '2025-11-01', type: 'cz', label: 'ZKB + 6 vyhlášek NÚKIB účinné' },
            { date: '2025-12-31', type: 'cz', label: 'Lhůta pro ohlášení existujících subjektů' },
            { date: '2026-01-20', type: 'adopt', label: 'Komise navrhuje zjednodušení NIS2 (omnibus)' },
            { date: '2026-02-08', type: 'enforce', label: '4 825 organizací registrováno (~75 %)' },
            { date: '2026-11-01', type: 'apply', label: 'Konec lhůty pro implementaci opatření (první vlna)' }
        ]
    },
    {
        id: 'csar',
        name: 'Chat Control',
        full: 'COM(2022) 209 — CSAR',
        nick: 'Nařízení o boji proti pohlavnímu zneužívání dětí (CSAR)',
        color: '#ef4444',
        type: 'Návrh nařízení EU (v trialozích)',
        status: 'proposal',
        statusLabel: 'V jednání — bez přijetí (květen 2026)',
        scope: 'Hosting, NIICS (messaging, VoIP, webmail), obchody s aplikacemi',
        structure: 'Návrh: příkazy k detekci, EU Centre (EUCSA), zajištění věku',
        czAct: '—',
        czBody: '— (zatím)',
        euBody: 'EU Centre on CSA (EUCSA — plánováno)',
        applicationDate: null,
        sanctionsUpperEur: null,
        sanctionsUpperPct: 6,
        sanctionsLowerEur: null,
        sanctionsLowerPct: null,
        sanctionsLabel: 'Dle finálního textu (úroveň DSA)',
        affectsWebApp: true,
        affectsAI: 'partial',
        criminal: false,
        managementLiability: 'nejasné',
        keyDuties: [
            '(NÁVRH) Posouzení rizik + plán zmírnění',
            '(NÁVRH) Příkaz k detekci CSAM (hash, klasifikátor, grooming)',
            'Zajištění věku (age assurance)',
            'Oznamování a rychlé odstranění obsahu',
            'Možné skenování na straně klienta (klient-side scanning) — sporné',
            'Notifikace EU Centre on CSA'
        ],
        features: {
            obligationsForWebApp: 'partial',
            sanctionsSevere: 'partial',
            extraTerritorial: 'partial',
            cookieRules: 'no',
            consentRequired: 'no',
            incidentReporting: 'partial',
            mgmtLiability: 'no',
            encryptionRules: 'yes',
            transparencyLabel: 'no',
            supplyChain: 'no',
            aiSpecific: 'partial',
            registrationDuty: 'no',
            criminalSanctions: 'no',
            riskAssessment: 'yes',
            humanOversight: 'partial'
        },
        related: null,
        sources: [
            { name: 'Návrh COM(2022) 209', url: 'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX:52022PC0209' },
            { name: 'EP Legislative Train', url: 'https://www.europarl.europa.eu/legislative-train' },
            { name: 'EDPB-EDPS Joint Opinion 2026', url: 'https://www.edpb.europa.eu' }
        ],
        events: [
            { date: '2020-09-10', type: 'proposal', label: 'Komise: dočasná výjimka z ePrivacy (COM(2020) 568)' },
            { date: '2021-07-14', type: 'adopt', label: 'Výjimka přijata — Chat Control 1.0' },
            { date: '2021-08-02', type: 'inforce', label: 'Dobrovolné skenování CSAM legální' },
            { date: '2022-05-11', type: 'proposal', label: 'Komise: návrh nařízení CSA (Chat Control 2.0)' },
            { date: '2023-11-14', type: 'adopt', label: 'LIBE přijímá zprávu' },
            { date: '2024-06-21', type: 'enforce', label: 'Rada odkládá hlasování — blokační menšina' },
            { date: '2025-07-01', type: 'origin', label: 'Dánské předsednictví: oživení povinného skenování' },
            { date: '2025-10-15', type: 'enforce', label: 'DE proti návrhu — Dánsko ustupuje od povinného skenování' },
            { date: '2025-12-09', type: 'adopt', label: 'První trialog' },
            { date: '2025-12-26', type: 'adopt', label: 'Rada: společný postoj (kompromis)' },
            { date: '2026-03-25', type: 'enforce', label: 'EP zamítá prodloužení výjimky 1.0 (311:228:92)' },
            { date: '2026-04-03', type: 'apply', label: 'Výjimka ePrivacy vyprší — právní vakuum' },
            { date: '2026-05-11', type: 'adopt', label: 'Plánovaný 5. trialog (kyperské předsednictví)' },
            { date: '2026-06-30', type: 'adopt', label: 'Cíl: politická dohoda do června 2026' }
        ]
    },
    {
        id: 'ai-copyright',
        name: 'AI © Copyright',
        full: 'AI-generated content — judikatura + ToS',
        nick: 'Autorské právo k AI obsahu (CDSM, ToS, soudy)',
        color: '#a855f7',
        type: 'Mix: směrnice CDSM, AI Akt čl. 50, judikatura, ToS',
        status: 'mixed',
        statusLabel: 'Roztříštěné — judikatura formuje rámec',
        scope: 'Generativní AI: text, obraz, video, audio; TDM výjimky',
        structure: 'CDSM 2019/790 čl. 3–4 (TDM), nár. autorské zákony, AI Akt čl. 50',
        czAct: 'zákon č. 121/2000 Sb. (§ 5, § 39c–39d)',
        czBody: 'Soudy + ÚOOÚ + ČOI',
        euBody: 'CJEU (Like Company v Google čeká); EP Report A10-0019/2026',
        applicationDate: null,
        sanctionsUpperEur: 35_000_000,
        sanctionsUpperPct: 7,
        sanctionsLowerEur: null,
        sanctionsLowerPct: null,
        sanctionsLabel: 'AI Akt: 35 mil. € / 7 % (audio non-compliance)',
        affectsWebApp: true,
        affectsAI: 'yes',
        criminal: false,
        managementLiability: 'omezeně',
        keyDuties: [
            'TDM opt-out respektování (CDSM čl. 4)',
            'Veřejné shrnutí tréninkových dat (AI Akt)',
            'Watermark/označení generovaného obsahu (čl. 50)',
            'ToS: licenční režim výstupů (free vs. paid vs. enterprise)',
            'Důkaz tvůrčí činnosti člověka pro vznik autorství',
            'Smluvní ochrana místo státního copyrightu',
            'Vyhnout se Llama 700M MAU limitu a syntetic-data zákazu'
        ],
        features: {
            obligationsForWebApp: 'partial',
            sanctionsSevere: 'yes',
            extraTerritorial: 'yes',
            cookieRules: 'no',
            consentRequired: 'partial',
            incidentReporting: 'no',
            mgmtLiability: 'no',
            encryptionRules: 'no',
            transparencyLabel: 'yes',
            supplyChain: 'partial',
            aiSpecific: 'yes',
            registrationDuty: 'no',
            criminalSanctions: 'partial',
            riskAssessment: 'partial',
            humanOversight: 'partial'
        },
        related: null,
        sources: [
            { name: 'CDSM Směrnice 2019/790', url: 'https://eur-lex.europa.eu/eli/dir/2019/790/oj' },
            { name: 'Zákon č. 121/2000 Sb.', url: 'https://www.zakonyprolidi.cz/cs/2000-121' },
            { name: 'EP Report A10-0019/2026', url: 'https://www.europarl.europa.eu' },
            { name: 'GEMA v. OpenAI (LG München I)', url: 'https://www.gema.de' }
        ],
        events: [
            { date: '2019-04-17', type: 'origin', label: 'CDSM 2019/790 — TDM výjimky (čl. 3, 4)' },
            { date: '2023-08-18', type: 'enforce', label: 'US Thaler v. Perlmutter — žádný copyright pro AI' },
            { date: '2023-10-11', type: 'enforce', label: 'CZ: MS Praha 10 C 13/2023 — DALL-E obrázek nechráněn' },
            { date: '2023-11-27', type: 'enforce', label: 'CN: Beijing Internet Court — Stable Diffusion chráněn (iter. promptování)' },
            { date: '2024-08-01', type: 'inforce', label: 'AI Akt v platnosti — copyright policy povinná pro GPAI' },
            { date: '2025-04-15', type: 'enforce', label: 'CJEU Like Company v. Google — Maďarsko referraje' },
            { date: '2025-11-15', type: 'enforce', label: 'DE: GEMA v. OpenAI — TDM nestačí pro memorizaci textů' },
            { date: '2026-02-10', type: 'enforce', label: 'EK varuje Dánsko — fragmentace (deepfake zákon)' },
            { date: '2026-03-01', type: 'adopt', label: 'EP Report A10-0019/2026 — transparentnost a opt-out registr' },
            { date: '2026-04-26', type: 'apply', label: 'OpenAI Sora — ukončení web/app' },
            { date: '2026-09-24', type: 'apply', label: 'Sora API — finální vypnutí' },
            { date: '2026-12-09', type: 'cz', label: 'Plánovaná transpozice PLD 2024/2853 (odpovědnost za výrobek)' }
        ]
    },
    {
        id: 'cz-national',
        name: 'Český rámec',
        full: 'Národní digitální právo ČR',
        nick: 'AutZ, OZ, ZoOS, ZoSIS, ZEK, ZP, daně, AI/DSA návrhy',
        color: '#0ea5e9',
        type: 'Sada národních zákonů + transpozice EU',
        status: 'mixed',
        statusLabel: 'Plně účinné s mezerami (AI, DSA)',
        scope: 'SW vývoj, e-commerce, online služby, kyber, pracovní právo, AI',
        structure: 'AutZ 121/2000 + OZ 89/2012 + ZoOS 634/1992 + ZoSIS 480/2004 + ZEK 127/2005 + ZP 262/2006 + ZKB 264/2025',
        czAct: 'mnohočetné — viz výše',
        czBody: 'ÚOOÚ, ČTÚ, ČOI, NÚKIB, MPO, Finanční správa, ÚPV',
        euBody: '— (vnitrostátní)',
        applicationDate: '2025-11-01',
        sanctionsUpperEur: 20_000_000,
        sanctionsUpperPct: 4,
        sanctionsLowerEur: null,
        sanctionsLowerPct: null,
        sanctionsLabel: 'ČTÚ: 50 mil. Kč / 10 %, ČOI: 5 mil. Kč',
        affectsWebApp: true,
        affectsAI: 'partial',
        criminal: true,
        managementLiability: 'silná (NIS2, švarcsystém)',
        keyDuties: [
            'Cookie opt-in dle ZEK § 89(3)',
            'Opt-in marketing (§ 7 zák. 480/2004 Sb.)',
            'Předsmluvní informace (§ 1820 OZ) + odstoupení do 14 dní',
            'Sleva podle § 12a ZoOS — referenční cena 30 dní',
            'Smlouva o dodání digitálního obsahu (§ 2389a–u OZ)',
            'Zaměstnanecké dílo SW — § 58 AutZ',
            'ZKB samoidentifikace (≥ 50 zaměstnanců) přes portál NÚKIB',
            'DAC7 oznamování platforem',
            'OSS pro přeshraniční DPH (limit 10 000 €)',
            'Home office dohoda + 4,70 Kč/h paušál (2026)',
            'Vyhnout se švarcsystému — IT junioři jen v PP'
        ],
        features: {
            obligationsForWebApp: 'yes',
            sanctionsSevere: 'partial',
            extraTerritorial: 'partial',
            cookieRules: 'yes',
            consentRequired: 'yes',
            incidentReporting: 'yes',
            mgmtLiability: 'yes',
            encryptionRules: 'yes',
            transparencyLabel: 'partial',
            supplyChain: 'yes',
            aiSpecific: 'partial',
            registrationDuty: 'yes',
            criminalSanctions: 'yes',
            riskAssessment: 'partial',
            humanOversight: 'partial'
        },
        related: '/czech-law/',
        sources: [
            { name: 'e-Sbírka', url: 'https://www.e-sbirka.gov.cz' },
            { name: 'Zákony pro lidi', url: 'https://www.zakonyprolidi.cz' },
            { name: 'ČOI', url: 'https://www.coi.gov.cz' },
            { name: 'ČTÚ', url: 'https://ctu.gov.cz' },
            { name: 'NÚKIB', url: 'https://nukib.gov.cz' },
            { name: 'MPO – AI', url: 'https://mpo.gov.cz/cz/podnikani/digitalni-ekonomika/umela-inteligence/' }
        ],
        events: [
            { date: '1992-12-16', type: 'origin', label: 'Zákon č. 634/1992 Sb. o ochraně spotřebitele' },
            { date: '2000-12-01', type: 'origin', label: 'AutZ č. 121/2000 Sb. účinný' },
            { date: '2004-04-07', type: 'origin', label: 'Zákon 480/2004 Sb. (e-commerce, safe harbour)' },
            { date: '2005-04-22', type: 'origin', label: 'ZEK č. 127/2005 Sb.' },
            { date: '2007-01-01', type: 'origin', label: 'Zákoník práce č. 262/2006 Sb.' },
            { date: '2014-01-01', type: 'origin', label: 'Občanský zákoník 89/2012 Sb. účinný' },
            { date: '2015-01-01', type: 'inforce', label: 'ZKB 181/2014 Sb. (NIS1)' },
            { date: '2019-04-24', type: 'cz', label: 'Zákon 110/2019 Sb. (adaptace GDPR)' },
            { date: '2022-01-01', type: 'apply', label: 'Opt-in cookies (novela ZEK 374/2021 Sb.)' },
            { date: '2023-01-01', type: 'apply', label: 'EET zrušena (zák. 458/2022 Sb.)' },
            { date: '2023-01-06', type: 'apply', label: 'Omnibus novela 374/2022 Sb. (sleva 30 dní)' },
            { date: '2025-06-01', type: 'apply', label: 'Flexinovela ZP 120/2025 Sb.' },
            { date: '2025-11-01', type: 'apply', label: 'ZKB 264/2025 Sb. (NIS2) účinný — ruší 181/2014' },
            { date: '2025-12-12', type: 'proposal', label: 'Vláda předkládá zákon o digitální ekonomice (DSA)' },
            { date: '2026-01-01', type: 'apply', label: 'Paušál home office 4,70 Kč/h (vyhl. 572/2025 Sb.)' },
            { date: '2026-08-02', type: 'apply', label: 'Plán: účinnost adaptačního zákona o AI' },
            { date: '2026-12-09', type: 'apply', label: 'Lhůta pro transpozici PLD 2024/2853' }
        ]
    }
];

// ---------- FEATURES (rows of comparison) ----------
const FEATURES = [
    { id: 'type', label: 'Typ předpisu', kind: 'text', getter: r => r.type },
    { id: 'status', label: 'Stav', kind: 'status', getter: r => r.status },
    { id: 'applicationDate', label: 'Účinnost', kind: 'date', getter: r => r.applicationDate || '—' },
    { id: 'scope', label: 'Rozsah / adresát', kind: 'text', getter: r => r.scope },
    { id: 'structure', label: 'Struktura', kind: 'text', getter: r => r.structure },
    { id: 'sanctionsLabel', label: 'Sankce (horní hranice)', kind: 'text', getter: r => r.sanctionsLabel || '—' },
    { id: 'euBody', label: 'EU orgán', kind: 'text', getter: r => r.euBody },
    { id: 'czBody', label: 'Český orgán', kind: 'text', getter: r => r.czBody },
    { id: 'czAct', label: 'Český zákon / transpozice', kind: 'text', getter: r => r.czAct },
    { id: 'keyDuties', label: 'Hlavní povinnosti', kind: 'list', getter: r => r.keyDuties },
    { id: 'managementLiability', label: 'Odpovědnost vedení', kind: 'text', getter: r => r.managementLiability },
    { id: 'criminal', label: 'Trestní postih možný', kind: 'bool', getter: r => r.criminal },
    { id: 'affectsAI', label: 'Týká se AI', kind: 'trib', getter: r => r.affectsAI },
    { id: 'affectsWebApp', label: 'Týká se webové aplikace', kind: 'bool', getter: r => r.affectsWebApp },
    { id: 'sources', label: 'Zdroje', kind: 'sources', getter: r => r.sources }
];

// ---------- HEATMAP CAPABILITIES ----------
const HEAT_CAPS = [
    { key: 'obligationsForWebApp', label: 'Dopad na webovou aplikaci' },
    { key: 'sanctionsSevere', label: 'Tvrdé sankce (≥ 10 mil. €)' },
    { key: 'extraTerritorial', label: 'Extra-teritoriální dopad' },
    { key: 'consentRequired', label: 'Vyžaduje souhlas uživatele' },
    { key: 'cookieRules', label: 'Pravidla pro cookies' },
    { key: 'incidentReporting', label: 'Povinné hlášení incidentů' },
    { key: 'mgmtLiability', label: 'Osobní odpovědnost vedení' },
    { key: 'encryptionRules', label: 'Šifrování / E2EE pravidla' },
    { key: 'transparencyLabel', label: 'Označení / watermark obsahu' },
    { key: 'supplyChain', label: 'Bezpečnost dodavatel. řetězce' },
    { key: 'aiSpecific', label: 'AI-specifické povinnosti' },
    { key: 'registrationDuty', label: 'Registrační povinnost' },
    { key: 'criminalSanctions', label: 'Trestní sankce' },
    { key: 'riskAssessment', label: 'Posouzení rizik / DPIA / FRIA' },
    { key: 'humanOversight', label: 'Lidský dohled / přezkum' }
];

// ---------- EVENT TYPE COLORS ----------
const EVENT_TYPES = {
    origin: { label: 'kontext / vznik', color: '#94a3b8', shape: 'rect' },
    proposal: { label: 'návrh', color: '#3b82f6', shape: 'triangle' },
    adopt: { label: 'přijetí / dohoda', color: '#0ea5e9', shape: 'rectRot' },
    publish: { label: 'publikace', color: '#8b5cf6', shape: 'rectRounded' },
    inforce: { label: 'vstup v platnost', color: '#22c55e', shape: 'circle' },
    apply: { label: 'aplikace povinností', color: '#16a34a', shape: 'cross' },
    enforce: { label: 'vymáhání / klíč. judikát', color: '#ef4444', shape: 'star' },
    cz: { label: 'ČR — transpozice / orgán', color: '#0284c7', shape: 'rectRot' }
};

// ---------- STATE ----------
const state = {
    topics: new Set(REGULATIONS.map(r => r.id)),
    features: new Set(FEATURES.map(f => f.id))
};

const charts = {};

// ---------- BOOT ----------
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('themeBtn').addEventListener('click', toggleTheme);
    renderTopicFilters();
    renderFeatureFilters();
    bindBulkButtons();
    renderAll();
});

function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('ai_bridge_theme', next); } catch (e) {}
    renderAll();
}

function bindBulkButtons() {
    document.getElementById('topicAll').addEventListener('click', () => {
        REGULATIONS.forEach(r => state.topics.add(r.id));
        renderTopicFilters(); renderAll();
    });
    document.getElementById('topicNone').addEventListener('click', () => {
        state.topics.clear(); renderTopicFilters(); renderAll();
    });
    document.getElementById('featAll').addEventListener('click', () => {
        FEATURES.forEach(f => state.features.add(f.id));
        renderFeatureFilters(); renderAll();
    });
    document.getElementById('featNone').addEventListener('click', () => {
        state.features.clear(); renderFeatureFilters(); renderAll();
    });
}

function renderTopicFilters() {
    const root = document.getElementById('topicFilters');
    root.innerHTML = '';
    REGULATIONS.forEach(r => {
        const active = state.topics.has(r.id);
        const chip = document.createElement('button');
        chip.className = 'chip' + (active ? ' active' : '');
        chip.style.background = active ? r.color : '';
        chip.style.borderColor = active ? r.color : '';
        chip.innerHTML = `<span class="dot" style="background:${active ? '#fff' : r.color};"></span>${r.name}`;
        chip.title = r.full;
        chip.addEventListener('click', () => {
            if (state.topics.has(r.id)) state.topics.delete(r.id);
            else state.topics.add(r.id);
            renderTopicFilters();
            renderAll();
        });
        root.appendChild(chip);
    });
}

function renderFeatureFilters() {
    const root = document.getElementById('featureFilters');
    root.innerHTML = '';
    FEATURES.forEach(f => {
        const active = state.features.has(f.id);
        const chip = document.createElement('button');
        chip.className = 'chip' + (active ? ' active' : '');
        if (active) {
            chip.style.background = '#1f2937';
            chip.style.borderColor = '#1f2937';
            chip.style.color = '#fff';
        }
        chip.textContent = f.label;
        chip.addEventListener('click', () => {
            if (state.features.has(f.id)) state.features.delete(f.id);
            else state.features.add(f.id);
            renderFeatureFilters();
            renderAll();
        });
        root.appendChild(chip);
    });
}

function activeRegs() { return REGULATIONS.filter(r => state.topics.has(r.id)); }
function activeFeatures() { return FEATURES.filter(f => state.features.has(f.id)); }

// ---------- MAIN RENDER ----------
function renderAll() {
    renderCards();
    renderComparisonTable();
    renderTimeline();
    renderSanctions();
    renderHeatmap();
    renderYearHistogram();
    renderUpcoming();
    renderSources();
}

// ---------- DETAIL CARDS ----------
function renderCards() {
    const root = document.getElementById('cardGrid');
    root.innerHTML = '';
    const regs = activeRegs();
    if (regs.length === 0) {
        root.innerHTML = '<p class="sub italic col-span-full">Žádné téma nevybráno.</p>';
        return;
    }
    regs.forEach(r => {
        const card = document.createElement('div');
        card.className = 'surface p-4 detail-card flex flex-col gap-2';
        card.style.borderTop = `4px solid ${r.color}`;
        card.innerHTML = `
            <div class="flex items-start justify-between gap-2">
                <div>
                    <div class="font-bold text-lg">${r.name}</div>
                    <div class="text-xs sub">${r.full}</div>
                </div>
                <span class="status-pill status-${r.status}">${r.statusLabel}</span>
            </div>
            <p class="text-sm muted">${r.nick}</p>
            <div class="text-xs sub space-y-1 mt-1">
                <div><strong>Účinnost:</strong> ${r.applicationDate || '— (návrh)'}</div>
                <div><strong>Sankce:</strong> ${r.sanctionsLabel || '—'}</div>
                <div><strong>EU:</strong> ${r.euBody}</div>
                <div><strong>ČR:</strong> ${r.czBody}</div>
            </div>
            ${r.related ? `<a href="${r.related}" class="text-sm font-semibold mt-2" style="color:${r.color};">Detailní stránka →</a>` : ''}
        `;
        root.appendChild(card);
    });
}

// ---------- COMPARISON TABLE ----------
function renderComparisonTable() {
    const tbl = document.getElementById('cmpTable');
    const regs = activeRegs();
    const feats = activeFeatures();
    if (regs.length === 0 || feats.length === 0) {
        tbl.innerHTML = '<tbody><tr><td class="p-4 sub italic">Vyber alespoň jedno téma a jednu vlastnost.</td></tr></tbody>';
        return;
    }
    let html = '<thead><tr><th class="feat-col">Vlastnost</th>';
    regs.forEach(r => {
        html += `<th style="min-width: 11rem;">
            <span class="reg-badge" style="background:${r.color};">${r.name}</span>
        </th>`;
    });
    html += '</tr></thead><tbody>';

    feats.forEach(f => {
        html += `<tr><td class="feat-label">${f.label}</td>`;
        regs.forEach(r => {
            html += `<td>${renderFeatureCell(f, r)}</td>`;
        });
        html += '</tr>';
    });
    html += '</tbody>';
    tbl.innerHTML = html;
}

function renderFeatureCell(feat, reg) {
    const v = feat.getter(reg);
    if (v === undefined || v === null || v === '') return '<span class="sub">—</span>';
    switch (feat.kind) {
        case 'text': return escapeHtml(String(v));
        case 'date': return `<span class="font-mono text-xs">${v}</span>`;
        case 'status': return `<span class="status-pill status-${reg.status}">${reg.statusLabel}</span>`;
        case 'bool': return v ? '<span style="color:#16a34a;font-weight:600;">✓ Ano</span>' :
                                  '<span class="sub">✗ Ne</span>';
        case 'trib': return tribadge(v);
        case 'list':
            return `<ul class="list-disc ml-4 space-y-0.5 text-sm">${v.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul>`;
        case 'sources':
            return v.map(s => `<a href="${s.url}" target="_blank" rel="noopener" class="block text-xs underline" style="color:${reg.color};">${escapeHtml(s.name)}</a>`).join('');
    }
    return escapeHtml(String(v));
}

function tribadge(v) {
    if (v === 'yes') return '<span style="color:#16a34a;font-weight:600;">✓ Ano</span>';
    if (v === 'partial') return '<span style="color:#d97706;font-weight:600;">~ Částečně</span>';
    if (v === 'no') return '<span class="sub">✗ Ne</span>';
    return escapeHtml(String(v));
}

// ---------- TIMELINE ----------
function renderTimeline() {
    const regs = activeRegs();
    const ctx = document.getElementById('timelineChart').getContext('2d');
    if (charts.timeline) charts.timeline.destroy();
    if (regs.length === 0) {
        document.getElementById('timelineLegend').innerHTML = '';
        return;
    }
    const datasets = regs.map((r, idx) => ({
        label: r.name,
        regId: r.id,
        data: r.events.map(e => ({
            x: new Date(e.date).getTime(),
            y: idx,
            ev: e,
            reg: r
        })),
        borderColor: r.color,
        backgroundColor: r.color,
        pointBackgroundColor: r.events.map(e => EVENT_TYPES[e.type]?.color || r.color),
        pointBorderColor: r.color,
        pointBorderWidth: 2,
        pointRadius: 7,
        pointHoverRadius: 10,
        showLine: true,
        borderWidth: 1.5,
        tension: 0
    }));

    const isDark = document.documentElement.dataset.theme === 'dark';
    const gridColor = isDark ? 'rgba(148,163,184,0.25)' : 'rgba(148,163,184,0.35)';
    const textColor = isDark ? '#E5E7EB' : '#374151';

    charts.timeline = new Chart(ctx, {
        type: 'scatter',
        data: { datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'nearest', intersect: true },
            scales: {
                x: {
                    type: 'linear',
                    min: new Date('1994-01-01').getTime(),
                    max: new Date('2029-06-01').getTime(),
                    ticks: {
                        color: textColor,
                        callback: v => new Date(v).getFullYear()
                    },
                    grid: { color: gridColor }
                },
                y: {
                    min: -0.5,
                    max: regs.length - 0.5,
                    ticks: {
                        color: textColor,
                        stepSize: 1,
                        callback: function (v) { return regs[v]?.name || ''; }
                    },
                    grid: { color: gridColor }
                }
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: items => {
                            const d = new Date(items[0].raw.x);
                            return d.toISOString().slice(0, 10);
                        },
                        label: ctx => {
                            const ev = ctx.raw.ev;
                            const reg = ctx.raw.reg;
                            return [`${reg.name}: ${ev.label}`, `Typ: ${EVENT_TYPES[ev.type]?.label || ev.type}`];
                        }
                    }
                }
            }
        }
    });

    // legend for event types
    const legend = document.getElementById('timelineLegend');
    legend.innerHTML = Object.entries(EVENT_TYPES).map(([k, v]) =>
        `<span class="item"><span class="swatch" style="background:${v.color};"></span>${v.label}</span>`
    ).join('');
}

// ---------- SANCTIONS CHART ----------
function renderSanctions() {
    const regs = activeRegs().filter(r => r.sanctionsUpperEur || r.sanctionsLowerEur);
    const ctx = document.getElementById('sanctionsChart').getContext('2d');
    if (charts.sanctions) charts.sanctions.destroy();
    if (regs.length === 0) return;

    const isDark = document.documentElement.dataset.theme === 'dark';
    const textColor = isDark ? '#E5E7EB' : '#374151';
    const gridColor = isDark ? 'rgba(148,163,184,0.25)' : 'rgba(148,163,184,0.35)';

    charts.sanctions = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: regs.map(r => r.name),
            datasets: [
                {
                    label: 'Horní hranice (mil. €)',
                    data: regs.map(r => r.sanctionsUpperEur ? r.sanctionsUpperEur / 1_000_000 : 0),
                    backgroundColor: regs.map(r => r.color),
                    borderRadius: 6
                },
                {
                    label: 'Dolní hranice (mil. €)',
                    data: regs.map(r => r.sanctionsLowerEur ? r.sanctionsLowerEur / 1_000_000 : 0),
                    backgroundColor: regs.map(r => r.color + '88'),
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: 'y',
            plugins: {
                legend: { labels: { color: textColor } },
                tooltip: {
                    callbacks: {
                        afterBody: items => {
                            const reg = regs[items[0].dataIndex];
                            const pct = items[0].datasetIndex === 0 ? reg.sanctionsUpperPct : reg.sanctionsLowerPct;
                            return pct ? `${pct} % celosvětového obratu (vyšší z částek)` : '';
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'mil. EUR', color: textColor },
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                },
                y: { ticks: { color: textColor }, grid: { color: gridColor } }
            }
        }
    });
}

// ---------- HEATMAP ----------
function renderHeatmap() {
    const regs = activeRegs();
    const root = document.getElementById('heatmap');
    if (regs.length === 0) {
        root.innerHTML = '<p class="sub italic">Žádné téma nevybráno.</p>';
        return;
    }
    root.style.gridTemplateColumns = `minmax(220px,1fr) repeat(${regs.length}, minmax(110px,1fr))`;
    let html = '<div class="heatmap-row-label"></div>';
    regs.forEach(r => {
        html += `<div class="heatmap-row-label text-center" style="color:${r.color};">${r.name}</div>`;
    });
    HEAT_CAPS.forEach(cap => {
        html += `<div class="heatmap-row-label">${cap.label}</div>`;
        regs.forEach(r => {
            const v = r.features[cap.key];
            let cls, txt, bg;
            if (v === 'yes') { cls = 'heatmap-cell-yes'; txt = 'Ano'; bg = r.color; }
            else if (v === 'partial') { cls = 'heatmap-cell-partial'; txt = 'Část.'; bg = '#fbbf24'; }
            else { cls = 'heatmap-cell-empty'; txt = '—'; bg = ''; }
            html += `<div class="heatmap-cell ${cls}" style="${bg ? `background:${bg};` : ''}" title="${cap.label} – ${r.name}: ${txt}">${txt}</div>`;
        });
    });
    root.innerHTML = html;
}

// ---------- YEAR HISTOGRAM ----------
function renderYearHistogram() {
    const regs = activeRegs();
    const ctx = document.getElementById('yearHistogram').getContext('2d');
    if (charts.yearHistogram) charts.yearHistogram.destroy();
    if (regs.length === 0) return;

    const minYear = 1990;
    const maxYear = 2028;
    const counts = {};
    for (let y = minYear; y <= maxYear; y++) counts[y] = {};
    regs.forEach(r => {
        r.events.forEach(e => {
            const y = new Date(e.date).getFullYear();
            if (y < minYear || y > maxYear) return;
            counts[y][r.id] = (counts[y][r.id] || 0) + 1;
        });
    });

    const labels = Object.keys(counts);
    const datasets = regs.map(r => ({
        label: r.name,
        data: labels.map(y => counts[y][r.id] || 0),
        backgroundColor: r.color,
        stack: 'all',
        borderRadius: 3
    }));

    const isDark = document.documentElement.dataset.theme === 'dark';
    const textColor = isDark ? '#E5E7EB' : '#374151';
    const gridColor = isDark ? 'rgba(148,163,184,0.25)' : 'rgba(148,163,184,0.35)';

    charts.yearHistogram = new Chart(ctx, {
        type: 'bar',
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: textColor } } },
            scales: {
                x: {
                    stacked: true,
                    ticks: { color: textColor, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 },
                    grid: { color: gridColor }
                },
                y: {
                    stacked: true,
                    title: { display: true, text: 'Počet milníků', color: textColor },
                    ticks: { color: textColor, precision: 0 },
                    grid: { color: gridColor }
                }
            }
        }
    });
}

// ---------- UPCOMING ----------
function renderUpcoming() {
    const root = document.getElementById('upcomingList');
    root.innerHTML = '';
    const today = new Date('2026-05-18');
    const regs = activeRegs();
    const upcoming = [];
    regs.forEach(r => {
        r.events.forEach(e => {
            const d = new Date(e.date);
            if (d > today) upcoming.push({ ...e, reg: r, date: e.date, dateObj: d });
        });
    });
    upcoming.sort((a, b) => a.dateObj - b.dateObj);
    if (upcoming.length === 0) {
        root.innerHTML = '<p class="sub italic col-span-full">Žádné budoucí milníky pro vybrané filtry.</p>';
        return;
    }
    upcoming.slice(0, 30).forEach(ev => {
        const card = document.createElement('div');
        card.className = 'surface p-3 text-sm';
        card.style.borderLeft = `4px solid ${ev.reg.color}`;
        card.innerHTML = `
            <div class="text-xs font-mono sub">${ev.date}</div>
            <div class="font-semibold mt-1">
                <span class="reg-badge" style="background:${ev.reg.color};font-size:0.65rem;">${ev.reg.name}</span>
            </div>
            <div class="mt-1">${escapeHtml(ev.label)}</div>
            <div class="text-xs sub mt-1">${EVENT_TYPES[ev.type]?.label || ev.type}</div>
        `;
        root.appendChild(card);
    });
}

// ---------- SOURCES ----------
function renderSources() {
    const root = document.getElementById('sourcesList');
    root.innerHTML = '';
    const regs = activeRegs();
    if (regs.length === 0) {
        root.innerHTML = '<p class="sub italic col-span-full">Žádné téma nevybráno.</p>';
        return;
    }
    regs.forEach(r => {
        const card = document.createElement('div');
        card.className = 'surface p-4';
        card.style.borderTop = `3px solid ${r.color}`;
        card.innerHTML = `
            <div class="font-bold">${r.name}</div>
            <div class="text-xs sub mb-2">${r.full}</div>
            <ul class="space-y-1 text-sm">
                ${r.sources.map(s => `<li><a href="${s.url}" target="_blank" rel="noopener" class="underline" style="color:${r.color};">${escapeHtml(s.name)}</a></li>`).join('')}
            </ul>
        `;
        root.appendChild(card);
    });
}

// ---------- UTIL ----------
function escapeHtml(s) {
    return String(s)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}
