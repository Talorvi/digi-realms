# Digital Realms — roadmapa implementacyjna dla agentów AI

## Zakres

Dokument rozbija dwa pierwsze etapy projektu na małe zadania:

- **Krok 0 — stabilizacja repozytorium i zawartości**
- **Krok 1 — fundament implementacyjny**

Nie obejmuje jeszcze gameplayu: kont graczy, opieki, wykluwania, ewolucji, walki ani wypraw.

## Reguły delegowania

Każdy agent musi:

1. przeczytać `README.md`, `AGENTS.md` i dokumenty wskazane w tasku;
2. zmieniać wyłącznie dozwolone ścieżki;
3. nie rozszerzać zakresu „przy okazji”;
4. dodać lub uruchomić wskazane testy;
5. pozostawić repozytorium w działającym stanie;
6. zwrócić:
   - podsumowanie;
   - listę plików;
   - wykonane komendy;
   - wyniki testów;
   - ograniczenia;
   - potwierdzenie braku zmian poza zakresem.

### Definition of Done pojedynczego taska

- wszystkie kryteria akceptacji są spełnione;
- lint, typecheck i właściwe testy przechodzą;
- brak nieudokumentowanych decyzji;
- zmiana jest mała i możliwa do niezależnego review;
- nie dodano funkcji spoza taska.

## Graf zależności

```mermaid
flowchart TD
    subgraph S0["Krok 0 — stabilizacja"]
        A1["DR-0001 Audyt bazowy"]
        A2["DR-0002 Źródła kanoniczne"]
        A3["DR-0003 Briefy pierwszych form"]
        A4["DR-0004 AGENTS i CONTRIBUTING"]
        A5["DR-0005 Git bootstrap"]
        A6["DR-0006 Workspace assetów"]
        A7["DR-0007 Walidator contentu"]
        A8["DR-0008 Schema requirement sets"]
        A9["DR-0009 Brama G0"]
    end

    subgraph S1["Krok 1 — fundament"]
        B1["DR-0101 pnpm workspace"]
        B2["DR-0102 TypeScript i lint"]
        B3["DR-0103 Vue scaffold"]
        B4["DR-0104 App shell"]
        B5["DR-0105 SpaceTimeDB scaffold"]
        B6["DR-0106 Contracts"]
        B7["DR-0107 Domain"]
        B8["DR-0108 Content package"]
        B9["DR-0109 Bindings workflow"]
        B10["DR-0110 Content CLI"]
        B11["DR-0111 Vitest"]
        B12["DR-0112 Playwright"]
        B13["DR-0113 Granice architektury"]
        B14["DR-0114 Local dev"]
        B15["DR-0115 Environment"]
        B16["DR-0116 CI"]
        B17["DR-0117 Vercel preview"]
        B18["DR-0118 SpaceTimeDB staging"]
        B19["DR-0119 Smoke test"]
        B20["DR-0120 Brama G1"]
    end

    A1 --> A2
    A1 --> A4
    A1 --> A5
    A2 --> A3
    A2 --> A7
    A2 --> A8
    A3 --> A6
    A4 --> A9
    A5 --> A9
    A6 --> A9
    A7 --> A9
    A8 --> A9

    A9 --> B1
    B1 --> B2
    B1 --> B3
    B1 --> B5
    B2 --> B6
    B2 --> B7
    B2 --> B8
    B3 --> B4
    B5 --> B9
    B6 --> B9
    B8 --> B10
    B2 --> B11
    B3 --> B12
    B6 --> B13
    B7 --> B13
    B8 --> B13
    B4 --> B14
    B5 --> B14
    B9 --> B14
    B3 --> B15
    B5 --> B15
    B10 --> B16
    B11 --> B16
    B12 --> B16
    B13 --> B16
    B14 --> B17
    B15 --> B17
    B14 --> B18
    B15 --> B18
    B17 --> B19
    B18 --> B19
    B9 --> B19
    B16 --> B20
    B19 --> B20
```

# Krok 0 — stabilizacja projektu

## DR-0001 — audyt bazowy projektu

**Cel:** utworzyć powtarzalny snapshot obecnego stanu.

**Zależności:** brak.

**Czyta:** `README.md`, `docs/**`, `content/evolution-lines/**`.

**Zmienia wyłącznie:**

- `docs/project-baseline.md`
- `docs/verification-checklist.md`

**Zakres:**

- spis aktualnej struktury;
- liczba dokumentów, form i tras;
- brakujące elementy techniczne;
- lista istniejących źródeł;
- checklista ponownej weryfikacji.

**Akceptacja:**

- odnotowano brak scaffoldu aplikacji;
- odnotowano brak requirement definitions;
- odnotowano brak katalogów assetów;
- stan istniejący jest oddzielony od planowanego;
- każda wymieniona ścieżka istnieje.

**Testy:**

- porównanie liczby nodes/routes z manifestem;
- kontrola istnienia wymienionych plików.

**Poza zakresem:** poprawianie wykrytych problemów.

---

## DR-0002 — hierarchia źródeł kanonicznych

**Cel:** rozstrzygać konflikty między manifestem, plikami stworzeń, dokumentacją i grafikami.

**Zależności:** DR-0001.

**Zmienia:**

- `content/evolution-lines/README.md`
- `docs/content-source-of-truth.md`

**Wymagana hierarchia:**

1. `manifest.json` — klucze, graf, role, etapy, dostępność;
2. `creatures/*.md` — kanoniczny opis konkretnej formy;
3. `design-notes.md` — reguły rodziny;
4. `digipedia.md` — treści publiczne;
5. dokumenty planistyczne — historia decyzji;
6. prompty i assety — materiały pochodne.

**Akceptacja:**

- opisano procedurę propagowania zmian;
- display name można zmienić bez zmiany stable key;
- asset nie staje się automatycznie źródłem prawdy;
- prompty muszą być ponownie zatwierdzane po zmianie briefu;
- brak uszkodzonych linków.

---

## DR-0003 — zamrożenie briefów pierwszych pięciu form

**Cel:** ujednolicić Pulseglass Egg, Blinkseed, Pollen, Cinderlyn i Mirebit.

**Zależności:** DR-0002.

**Zmienia wyłącznie:**

- pięć odpowiednich plików w `content/evolution-lines/pulseglass/creatures/`;
- opcjonalnie `content/evolution-lines/pulseglass/art-direction.md`;
- `design-notes.md`, tylko gdy dotyczy wspólnej rodziny.

**Zakres dla każdej formy:**

- jednozdaniowy pitch;
- sylwetka;
- proporcje;
- materiały;
- paleta;
- twarz i emocje;
- sposób ruchu;
- Habitat behaviour;
- wymagane assety;
- originality risks;
- odrzucone warianty.

**Szczególny blocker:** Mirebit ma obecnie konkurencyjne koncepcje. Task musi wybrać jedną wersję albo świadomie scalić elementy.

**Akceptacja:**

- brak sprzecznych cech w jednym briefie;
- minimum trzy continuity anchors;
- Cinderlyn i Mirebit są równorzędnymi Rookie routes;
- prompt graficzny można stworzyć wyłącznie z pliku kanonicznego;
- stable keys i graf pozostają bez zmian.

**Testy:** checklista z `creature-design-principles.md`.

**Poza zakresem:** generowanie grafik i zmiana nazw.

---

## DR-0004 — instrukcje dla agentów

**Cel:** dodać reguły repozytorium obowiązujące każdego agenta.

**Zależności:** DR-0001.

**Tworzy:**

- `AGENTS.md`
- `CONTRIBUTING.md`
- `docs/agent-task-template.md`

**AGENTS.md musi określać:**

- modularny monolit;
- server-authoritative rules;
- thin reducers;
- brak logiki domenowej w Vue;
- stable keys;
- źródła kanoniczne;
- obowiązkowe komendy kontroli;
- format raportu;
- zasady generated files;
- zakaz rozszerzania zakresu.

**Akceptacja:** agent po przeczytaniu dokumentu wie, co może zmienić, co testować i jak raportować.

---

## DR-0005 — inicjalizacja Git

**Cel:** utworzyć poprawne repozytorium Git.

**Zależności:** DR-0001.

**Tworzy/zmienia:**

- `.git/`
- `.gitignore`
- `.gitattributes`
- `.editorconfig`
- opcjonalnie sekcję w `README.md`

**Akceptacja:**

- `git status` działa;
- env, cache, IDE i pliki systemowe są ignorowane;
- końce linii są znormalizowane;
- nie usunięto dokumentacji;
- agent nie tworzy commita bez osobnego polecenia.

**Testy:** `git status --short` i kontrola `.gitignore`.

---

## DR-0006 — workspace assetów Pulseglass

**Cel:** utworzyć lekką strukturę dla assetów, bez ciężkich binariów.

**Zależności:** DR-0003.

**Zmienia:** `content/evolution-lines/pulseglass/assets/**`.

**Zakres:**

- 18 katalogów zgodnych z `assetDirectory`;
- template metadanych;
- statusy: draft, review, approved, deprecated;
- provenance: human, generated, edited, mixed;
- usage rights, revision, spoiler visibility.

**Akceptacja:**

- każdy node manifestu ma katalog;
- brak dużych binariów bez metadanych;
- naming odpowiada `assets/README.md`;
- przyszłe ukryte formy nie wyciekają przez publiczne URL.

**Test:** skrypt sprawdzający wszystkie `assetDirectory`.

---

## DR-0007 — walidator manifestu i frontmatter

**Cel:** zautomatyzować kontrolę contentu.

**Zależności:** DR-0002 i DR-0005.

**Docelowa lokalizacja:** `tools/content-validator/`.

**Waliduje:**

- JSON i JSON Schema;
- duplikaty node/route keys;
- route endpoints;
- kolejność etapów;
- obecność dokumentów;
- zgodność frontmatter;
- `previousForms` i `nextForms`;
- katalogi assetów;
- lokalne linki;
- wymagane sekcje plików stworzeń.

**Akceptacja:**

- kod 0 dla poprawnego contentu;
- kod różny od 0 dla błędnych fixtures;
- komunikat wskazuje plik i pole;
- narzędzie nie modyfikuje contentu.

**Fixtures minimum:**

- duplicate node;
- missing endpoint;
- wrong stage;
- missing document;
- frontmatter mismatch;
- missing section.

---

## DR-0008 — schema evolution requirement sets

**Cel:** zdefiniować format warunków ewolucji przed implementacją evaluatora.

**Zależności:** DR-0002.

**Tworzy:**

- `content/evolution-lines/_schema/evolution-requirements.schema.json`
- `content/evolution-lines/pulseglass/requirements/README.md`
- dwa przykłady: hatch i Pollen → Cinderlyn
- ADR lub design note

**Format obsługuje:**

- hard gates;
- weighted signals;
- ranges i flags;
- care history;
- personality i bond;
- environment affinity;
- combat mastery;
- recovery memories;
- private logic i public hints;
- ruleset version;
- deterministic tie-break;
- eligibility evidence.

**Akceptacja:**

- schema jest generyczna;
- nadaje się dla 24 tras;
- dwa przykłady przechodzą walidację;
- evaluator nie jest jeszcze implementowany;
- nieznane pola i operatory są odrzucane.

---

## DR-0009 — brama G0

**Cel:** potwierdzić gotowość do scaffoldu.

**Zależności:** DR-0003–DR-0008.

**Tworzy:** `docs/gates/G0-foundation-readiness.md`.

**G0 przechodzi, gdy:**

- Git istnieje;
- `AGENTS.md` istnieje;
- źródła kanoniczne są opisane;
- pięć pierwszych briefów jest spójnych;
- content validation przechodzi;
- katalogi assetów istnieją;
- schema requirements istnieje;
- blokery są rozwiązane lub jawnie zaakceptowane.

**Wynik:**

```text
STATUS: PASSED
```

albo:

```text
STATUS: BLOCKED
```

z listą blockerów.


# Krok 1 — fundament implementacyjny

## DR-0101 — pnpm workspace

**Cel:** utworzyć minimalne monorepo bez gameplayu.

**Zależności:** DR-0009 ze statusem `PASSED`.

**Tworzy:**

- `package.json`
- `pnpm-workspace.yaml`
- `pnpm-lock.yaml`
- `apps/web/`
- `modules/game/`
- `packages/contracts/`
- `packages/domain/`
- `packages/content/`
- `packages/test-support/`
- `tools/content-validator/`

**Akceptacja:**

- `pnpm install` działa;
- workspace wykrywa wszystkie pakiety;
- root scripts nie odwołują się do nieistniejących komend;
- brak gameplay logic;
- struktura odpowiada modularnemu monolitowi.

**Testy:** `pnpm -r list` i clean install.

---

## DR-0102 — wspólna konfiguracja TypeScript, ESLint i Prettier

**Cel:** jedna baza konfiguracji dla całego monorepo.

**Zależności:** DR-0101.

**Tworzy/zmienia:**

- `tsconfig.base.json`
- `eslint.config.*`
- `prettier.config.*`
- `.prettierignore`
- package-level configs tylko tam, gdzie są potrzebne

**Wymagania:**

- strict TypeScript;
- rozdzielenie browser/server;
- Vue support;
- test file support;
- Markdown content nie może być destrukcyjnie formatowany;
- brak kopiowania tych samych reguł do każdego pakietu.

**Akceptacja:**

- `pnpm typecheck`;
- `pnpm lint`;
- `pnpm format:check`;
- wszystkie trzy komendy przechodzą na scaffoldzie.

---

## DR-0103 — scaffold aplikacji Vue

**Cel:** utworzyć minimalną responsywną aplikację webową.

**Zależności:** DR-0101.

**Stack:**

- Vue 3;
- Vite;
- TypeScript;
- Vue Router;
- Pinia;
- Tailwind CSS;
- PWA foundation.

**Zakres:**

- root layout;
- placeholder routes:
  - Habitat;
  - Partnerzy;
  - Wyprawy;
  - Walka;
  - Dziennik;
- mobile bottom navigation;
- desktop sidebar placeholder;
- brak realnego gameplayu.

**Akceptacja:**

- dev server i production build działają;
- wszystkie trasy się renderują;
- layout działa na mobile i desktop;
- brak logiki domenowej w komponentach;
- podstawowa nawigacja klawiaturą działa.

**Testy:** build i route smoke tests.

---

## DR-0104 — app shell i stany połączenia

**Cel:** przygotować frontend pod późniejsze subskrypcje i reconnect.

**Zależności:** DR-0103.

**Zmienia:**

- `apps/web/src/router/**`
- `apps/web/src/stores/**`
- `apps/web/src/layouts/**`
- `apps/web/src/components/system/**`
- `apps/web/src/views/**`

**Stany:**

- initializing;
- unauthenticated;
- connecting;
- connected;
- reconnecting;
- offline-readonly;
- fatal-error.

**Komponenty:**

- loading;
- empty state;
- connection banner;
- error handler;
- not found.

**Akceptacja:**

- każdy stan można zasymulować;
- offline UI nie udaje authoritative mutation;
- guards nie zawierają jeszcze właściwej logiki auth;
- komunikaty są dostępne dla czytników ekranu.

**Testy:** store transitions, route guards i rendering stanów.

---

## DR-0105 — scaffold modułu SpaceTimeDB

**Cel:** uruchomić minimalny moduł backendowy bez gameplayu.

**Zależności:** DR-0101.

**Zmienia:** `modules/game/**`.

**Zakres:**

- inicjalizacja TypeScript module;
- struktura przyszłych domen;
- techniczny health/version record lub równoważny mechanizm;
- development ping reducer;
- local start/publish command;
- brak tabel partnera i gracza.

**Akceptacja:**

- moduł się kompiluje;
- local publish działa;
- reducer testowy można wywołać;
- nie wystawiono bez potrzeby prywatnych tabel;
- struktura nie tworzy mikrousług.

**Testy:** module build, local publish i reducer call.

---

## DR-0106 — pakiet `contracts`

**Cel:** współdzielone, serializowalne kontrakty techniczne.

**Zależności:** DR-0102.

**Tworzy:** `packages/contracts/**`.

**Pierwszy zakres:**

- branded identifiers;
- result/error envelope;
- command metadata;
- idempotency key;
- content/ruleset version;
- connection status;
- public projection marker.

**Nie dodawać jeszcze:** Pet, Species, Battle, Evolution ani Inventory.

**Akceptacja:**

- brak zależności od Vue;
- brak zależności od SpaceTimeDB runtime;
- jeden kontrolowany public entrypoint;
- typy są serializowalne;
- brak klas zawierających zachowanie.

**Testy:** type tests i dependency check.

---

## DR-0107 — pakiet `domain`

**Cel:** przygotować czyste miejsce dla logiki domenowej.

**Zależności:** DR-0102.

**Tworzy:** `packages/domain/**`.

**Proponowane moduły:**

- `common`;
- `identity`;
- `lifecycle`;
- `care`;
- `evolution`;
- `combat`;
- `expeditions`;
- `habitat`;
- `journal`.

**Na tym etapie implementować wyłącznie:**

- invariant helper;
- exhaustive check;
- deterministic clock interface;
- deterministic random interface;
- domain error base.

**Akceptacja:**

- brak Vue i SpaceTimeDB dependencies;
- brak cykli;
- pakiet działa samodzielnie;
- puste moduły nie udają gotowej funkcjonalności.

**Testy:** helper unit tests i cycle check.

---

## DR-0108 — pakiet `content`

**Cel:** typowany read-only dostęp do wersjonowanego contentu.

**Zależności:** DR-0102, DR-0007, DR-0008.

**Tworzy:** `packages/content/**`.

**Zakres:**

- typy manifestu;
- parser manifestu;
- parser requirement definitions;
- release metadata;
- validation errors;
- read-only registry;
- bez evaluatora wymagań.

**Akceptacja:**

- Pulseglass manifest daje się załadować;
- błędny manifest daje czytelny błąd;
- stable keys nie są zastępowane display names;
- brak zależności od Vue;
- pakiet nie wykonuje mutations.

**Testy:** current manifest load, invalid fixture i registry snapshot.

---

## DR-0109 — generated bindings workflow

**Cel:** zautomatyzować wygenerowanie klienta SpaceTimeDB.

**Zależności:** DR-0105 i DR-0106.

**Zmienia:**

- workspace scripts;
- katalog generated;
- web adapter;
- dokumentację.

**Zakres:**

- jedna komenda generowania;
- czyszczenie starego outputu;
- decyzja, czy bindings są commitowane;
- generated code oddzielony od ręcznych adapterów;
- drift check w CI.

**Akceptacja:**

- clean generate działa;
- frontend kompiluje się z outputem;
- ponowne generowanie bez zmian jest stabilne;
- ręczny kod nie trafia do generated directory;
- błąd generowania kończy proces niepowodzeniem.

---

## DR-0110 — CLI walidacji contentu

**Cel:** zintegrować walidator z workspace.

**Zależności:** DR-0108.

**Docelowe komendy:**

```text
pnpm content:validate
pnpm content:validate:pulseglass
pnpm content:test
```

**Akceptacja:**

- aktualny content przechodzi;
- błędne fixtures nie przechodzą;
- output jest czytelny w CI;
- kod wyjścia jest poprawny;
- narzędzie niczego nie naprawia automatycznie.

**Testy:** schema, graph, frontmatter, sections, links i asset directories.


## DR-0111 — fundament Vitest

**Cel:** jedna konfiguracja testów jednostkowych dla aplikacji i pakietów.

**Zależności:** DR-0102.

**Tworzy/zmienia:**

- root Vitest config;
- konfiguracje projektów;
- `packages/test-support/**`;
- przykładowe testy.

**Helpers:**

- fake clock;
- deterministic random stub;
- fixture builders;
- assertion helpers.

**Akceptacja:**

- `pnpm test` działa;
- testy pakietów są izolowane;
- testy domeny nie wymagają bazy ani przeglądarki;
- fake clock jest gotowy do lifecycle engine;
- coverage nie blokuje pustego scaffoldu sztucznym progiem.

---

## DR-0112 — fundament Playwright

**Cel:** E2E smoke tests aplikacji webowej.

**Zależności:** DR-0103.

**Zakres:**

- lokalny web server;
- Chromium minimum;
- mobile viewport;
- desktop viewport;
- trace i screenshot przy błędzie;
- smoke test pięciu głównych tras.

**Akceptacja:**

- test działa headless;
- przechodzi na mobile i desktop;
- artefakty błędu trafiają do przewidywalnego katalogu;
- nie wymaga jeszcze backendu.

---

## DR-0113 — kontrola granic architektury

**Cel:** automatycznie blokować nieprawidłowe zależności.

**Zależności:** DR-0106, DR-0107, DR-0108.

**Reguły minimum:**

- `domain` nie importuje z `apps/web`;
- `domain` nie importuje SpaceTimeDB runtime;
- `content` nie importuje Vue;
- web nie importuje prywatnych tabel backendu;
- backend nie importuje UI;
- generated bindings są konsumowane przez adapter;
- brak cykli między domenami.

**Akceptacja:**

- celowe naruszenie fixture jest wykrywane;
- prawidłowy graph przechodzi;
- check działa jako root script;
- reguły trafiają do `AGENTS.md`.

---

## DR-0114 — zunifikowane komendy development

**Cel:** uruchamiać projekt bez ukrytych kroków.

**Zależności:** DR-0104, DR-0105, DR-0109.

**Komendy docelowe:**

```text
pnpm dev
pnpm dev:web
pnpm dev:db
pnpm bindings:generate
pnpm build
pnpm test
pnpm test:e2e
pnpm verify
```

**Akceptacja:**

- `pnpm dev` uruchamia wymagane procesy;
- Ctrl+C kończy dzieci;
- błędy procesów są widoczne;
- nie ma ręcznego kopiowania bindings;
- działa w Linux i WSL;
- clean install wystarcza do startu.

---

## DR-0115 — konfiguracja środowisk

**Cel:** oddzielić local, preview, staging i production.

**Zależności:** DR-0103 i DR-0105.

**Tworzy/zmienia:**

- `.env.example`;
- typowane env loaders;
- dokumentację;
- platform configs bez sekretów.

**Zmienne minimum:**

- environment name;
- SpaceTimeDB endpoint/database;
- OIDC placeholders;
- content release;
- ruleset version;
- log level;
- jawnie oznaczone public web variables.

**Akceptacja:**

- brak sekretów w repo;
- brak cichego production → local fallback;
- fail-fast przy brakującej zmiennej;
- `.env.example` jest kompletny;
- frontend nie otrzymuje private variables.

**Testy:** valid env, missing env, invalid URL i production build.

---

## DR-0116 — CI fundamentu

**Cel:** automatyczna kontrola każdej zmiany.

**Zależności:** DR-0110, DR-0111, DR-0112, DR-0113.

**Pipeline minimum:**

1. frozen install;
2. format check;
3. lint;
4. typecheck;
5. content validation;
6. unit tests;
7. web build;
8. module build;
9. generated bindings drift check;
10. Playwright smoke test.

**Akceptacja:**

- przechodzi na czystym checkout;
- cache nie maskuje dependencies;
- failure wskazuje etap;
- nie potrzebuje sekretów produkcyjnych;
- generated drift zatrzymuje pipeline.

---

## DR-0117 — Vercel preview

**Cel:** automatyczny preview frontendowego scaffoldu.

**Zależności:** DR-0114 i DR-0115.

**Zakres:**

- build config;
- SPA fallback;
- preview env;
- pnpm workspace support;
- dokumentacja deploy.

**Akceptacja:**

- preview działa;
- refresh nested route nie zwraca 404;
- wszystkie placeholder routes są dostępne;
- preview env nie używa production values;
- mobile smoke test przechodzi.

---

## DR-0118 — SpaceTimeDB staging

**Cel:** powtarzalny deployment minimalnego modułu.

**Zależności:** DR-0114 i DR-0115.

**Zakres:**

- staging publish scripts;
- jawna nazwa staging database;
- schema/module version;
- dokumentacja;
- testowy reducer.

**Akceptacja:**

- clean publish działa;
- repeat publish działa;
- local i staging są rozdzielone;
- bindings można wygenerować ze staging;
- publish nie wymaga edycji source code.

---

## DR-0119 — cross-stack smoke test

**Cel:** sprawdzić web → bindings → SpaceTimeDB.

**Zależności:** DR-0109, DR-0117, DR-0118.

**Scenariusz:**

1. web startuje;
2. klient łączy się z bazą;
3. wywołuje technical reducer;
4. odbiera wersję modułu lub projection;
5. pokazuje status;
6. reconnect nie duplikuje komendy.

**Dozwolone:** development-only diagnostic view poza normalną nawigacją.

**Akceptacja:**

- działa local;
- działa preview ze staging;
- backend unavailable pokazuje czytelny stan;
- reconnect jest przetestowany;
- schema mismatch ma jawny błąd.

---

## DR-0120 — brama G1

**Cel:** formalnie zakończyć Krok 1.

**Zależności:** DR-0116 i DR-0119.

**Tworzy/zmienia:**

- `docs/development.md`
- `docs/gates/G1-implementation-foundation.md`
- `README.md`
- roadmap status

**G1 przechodzi, gdy czysty checkout pozwala:**

1. zainstalować dependencies;
2. uruchomić web;
3. uruchomić backend;
4. wygenerować bindings;
5. zwalidować content;
6. uruchomić unit tests;
7. uruchomić E2E;
8. zbudować web;
9. zbudować module;
10. wdrożyć preview;
11. wdrożyć staging;
12. przejść cross-stack smoke test.

**Wynik:**

```text
STATUS: PASSED
```

lub:

```text
STATUS: BLOCKED
```

z konkretnymi blockerami.

**Definition of Done Kroku 1:**

- nadal brak gameplayu;
- scaffold jest powtarzalny;
- architektura jest egzekwowana automatycznie;
- content jest walidowany;
- local, preview i staging działają;
- następny task może zacząć identity mapping bez przebudowy fundamentu.

# Mapa specjalizacji agentów

## Agent repozytorium/tooling

Najlepsze taski:

- DR-0004;
- DR-0005;
- DR-0101;
- DR-0102;
- DR-0114;
- DR-0116.

## Agent content pipeline

Najlepsze taski:

- DR-0002;
- DR-0007;
- DR-0008;
- DR-0108;
- DR-0110.

## Agent art/content design

Najlepsze taski:

- DR-0003;
- DR-0006.

Nie powinien modyfikować aplikacji.

## Agent frontend

Najlepsze taski:

- DR-0103;
- DR-0104;
- DR-0112;
- DR-0117.

## Agent backend/SpaceTimeDB

Najlepsze taski:

- DR-0105;
- DR-0109;
- DR-0118;
- backendowa część DR-0119.

## Agent architektury i jakości

Najlepsze taski:

- DR-0009;
- DR-0106;
- DR-0107;
- DR-0111;
- DR-0113;
- DR-0120.

# Uniwersalny prompt delegujący

```text
Pracujesz w projekcie Digital Realms.

Wykonaj task: <TASK_ID> — <NAZWA>.

Przed rozpoczęciem przeczytaj:
- README.md
- AGENTS.md
- <DOKUMENTY WSKAZANE W TASKU>

Dozwolone ścieżki:
- <LISTA>

Nie zmieniaj:
- <LISTA POZA ZAKRESEM>

Wymagania:
- wykonaj wyłącznie zakres taska;
- nie dodawaj gameplayu spoza zadania;
- zachowaj server-authoritative architecture;
- zachowaj stable keys;
- uruchom wymagane testy;
- pozostaw projekt w działającym stanie.

Kryteria akceptacji:
<WKLEJ KRYTERIA TASKA>

Raport końcowy:
1. podsumowanie;
2. pliki;
3. komendy;
4. testy;
5. ograniczenia;
6. potwierdzenie braku zmian poza zakresem.
```

# Zalecany start

Pierwsze zadania:

```text
DR-0001
├── DR-0002
│   ├── DR-0003
│   │   └── DR-0006
│   ├── DR-0007
│   └── DR-0008
├── DR-0004
└── DR-0005

następnie:

DR-0009
└── DR-0101
    ├── DR-0102
    ├── DR-0103
    └── DR-0105
```

Najbezpieczniejszy pierwszy task dla agenta to **DR-0001**. Jest read-heavy, nie modyfikuje istniejącego contentu i tworzy punkt odniesienia dla wszystkich dalszych zmian.


## Implementation status — 2026-07-22

- DR-0001 through DR-0009: completed; G0 passed.
- DR-0101 through DR-0116: completed locally and represented in CI.
- DR-0117: completed; Vercel deployment verified at `https://digi-realms-web-2j65.vercel.app/`, including SPA deep links and the staging diagnostic route.
- DR-0118: completed; module published non-destructively to Maincloud database `digital-realms-staging-talorvi` and verified through schema inspection, reducer call, and SQL.
- DR-0119: completed locally and remotely; the Vercel client connected through generated bindings, subscribed to `module_info`, called the reducer, and observed the update.
- DR-0120: completed; formal G1 status is `PASSED` as recorded in `docs/gates/G1-implementation-foundation.md`.
- Step 1 is closed. Further gameplay work requires a successor roadmap beginning with the first vertical slice.
