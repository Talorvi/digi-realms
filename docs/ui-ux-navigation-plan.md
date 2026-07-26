# Digital Realms — plan UX, UI i nawigacji

## 1. Cel dokumentu

Ten dokument definiuje docelowe doświadczenie użytkownika, architekturę informacji, nawigację, strukturę ekranów, kluczowe ścieżki, zasady interakcji oraz kierunek wizualny aplikacji Digital Realms.

Plan nie opisuje wyłącznie wyglądu ekranów. Łączy UX z mechanikami gry, ograniczeniami technicznymi i długoterminowym rozwojem produktu. Interfejs musi pozostać czytelny po dodaniu nowych gatunków, technik, efektów statusowych, wydarzeń, regionów, trybów PvE, sezonów PvP, elementów habitatu i systemów społecznościowych.

Najważniejsza obietnica doświadczenia:

> Gracz otwiera habitat, natychmiast rozumie stan partnera i w kilku świadomych decyzjach wpływa na jego charakter, rozwój, przyszłą ewolucję oraz wspólną historię.

## 2. Główne cele UX

Interfejs powinien:

1. budować emocjonalną więź z aktywnym partnerem;
2. pozwalać zrozumieć aktualny stan gry w kilka sekund;
3. prowadzić do decyzji, a nie do mechanicznego opróżniania listy zadań;
4. prezentować złożone systemy stopniowo, bez przeciążenia początkującego gracza;
5. umożliwiać krótkie sesje trwające dwie–pięć minut;
6. wspierać dłuższe sesje związane z walką, wyprawami, kolekcją i planowaniem ewolucji;
7. szanować czas gracza i nie wywoływać presji ciągłego logowania;
8. jasno komunikować skutki działań nieodwracalnych;
9. dobrze działać na telefonie, tablecie i desktopie;
10. pozostać dostępny dla użytkowników korzystających z klawiatury, czytników ekranu, powiększenia i ograniczenia animacji.

## 3. Antycele UX

Aplikacja nie powinna przypominać:

- panelu administracyjnego z dziesiątkami tabel;
- mobilnej gry wypełnionej czerwonymi kropkami i nieodebranymi nagrodami;
- systemu wymagającego odwiedzenia wszystkich modułów każdego dnia;
- interfejsu, w którym ważne zasady są ukryte wyłącznie w tooltipach;
- gry, która komunikuje stan partnera tylko za pomocą koloru;
- aplikacji, w której każda nowa funkcja dodaje kolejną pozycję do głównego menu;
- świata, w którym partner jest jedynie kartą statystyk bez zachowania i obecności.

## 4. Model mentalny użytkownika

Gracz powinien postrzegać grę w następujący sposób:

```text
Mój habitat
└── mój aktywny partner
    ├── opieka i relacja
    ├── rozwój i ewolucja
    ├── przygotowanie do aktywności
    └── wspólne wspomnienia

Moja biblioteka partnerów
├── drużyny
├── wyprawy
├── PvE
├── PvP
└── dziedzictwo

Mój dziennik
├── poznane gatunki
├── badania ewolucji
├── techniki
├── historie partnerów
└── odkrycia świata
```

Z punktu widzenia użytkownika habitat jest domem, biblioteka jest składem drużyny, wyprawy i walka są aktywnościami, a dziennik jest pamięcią całej gry.

## 5. Priorytety informacji

W każdej chwili aplikacja powinna odpowiadać na cztery pytania:

1. **Czy mój partner potrzebuje teraz mojej uwagi?**
2. **Co sensownego mogę zrobić w tej chwili?**
3. **Do czego prowadzą moje obecne decyzje?**
4. **Co zmieniło się od ostatniej wizyty?**

Hierarchia informacji na ekranach:

1. stan krytyczny lub decyzja wymagająca działania;
2. główny cel bieżącego ekranu;
3. aktualny partner lub wybrana drużyna;
4. najważniejsze akcje;
5. postęp i konsekwencje;
6. dane szczegółowe;
7. informacje kolekcjonerskie i historyczne.

## 6. Architektura informacji

### 6.1 Pięć głównych obszarów

Główna nawigacja składa się z pięciu stabilnych sekcji:

1. **Habitat**
2. **Partnerzy**
3. **Wyprawy**
4. **Walka**
5. **Dziennik**

Nowe systemy powinny trafiać do jednego z tych obszarów lub do menu użytkownika. Nie należy dodawać kolejnych pozycji głównych bez wykazania, że istniejące obszary nie potrafią logicznie pomieścić nowej funkcji.

### 6.2 Habitat

Habitat jest domyślnym ekranem po uruchomieniu gry.

Każdy partner zajmujący jedno z maksymalnie czterech miejsc wychowu ma osobne terrarium. Zmiana
wybranego partnera przełącza widok na jego przestrzeń, a nie przenosi wszystkich partnerów do jednego
wspólnego środowiska.

Zawiera:

- aktywnego partnera;
- skrót stanu opieki;
- nastrój, stres i więź;
- kontekstowe akcje opieki;
- ważne wezwania partnera;
- ostatnie wydarzenia;
- aktywne projekty habitatu;
- zakończone aktywności oczekujące na obejrzenie;
- dostęp do trybu aranżacji;
- skrót warunków osobistego terrarium: temperatura, wilgotność, światło i woda;
- komfort partnera oraz czytelny wpływ środowiska na rozwój i tempo biologicznego starzenia;
- wejście do szczegółów aktywnego partnera.

Habitat nie powinien prezentować wszystkich liczb jednocześnie. Pierwsza warstwa ma pokazywać stan poprzez zachowanie partnera, krótkie etykiety i kilka najważniejszych wskaźników. Szczegóły są dostępne po rozwinięciu panelu kondycji.

### 6.3 Partnerzy

Sekcja Partnerzy obejmuje:

- aktywnego partnera;
- ograniczoną bibliotekę;
- wolne i zablokowane miejsca;
- filtrowanie po roli, etapie, typie, stanie i dostępności;
- drużyny walki;
- drużyny wypraw;
- zapisanie partnera do biblioteki;
- aktywowanie partnera z biblioteki;
- historię, dziedzictwo i wspomnienia;
- stan wskrzeszenia;
- emeryturę, memoriał i uwolnienie.

Każda karta partnera powinna eksponować indywidualność, a nie tylko gatunek. Priorytetem są: pseudonim, portret, etap, osobowość, więź, rola i aktualna dostępność.

### 6.4 Wyprawy

Sekcja Wyprawy obejmuje:

- mapę regionów;
- rekomendowane i dostępne wyprawy;
- aktywne wyprawy;
- raporty oczekujące na obejrzenie;
- przygotowanie drużyny i zapasów;
- zagrożenia, wymagane zdolności i poziom ryzyka;
- odkrycia, badania i postęp regionu;
- historię raportów.

Domyślny widok powinien odpowiadać na pytanie: „Gdzie mogę wysłać moich partnerów i co dzięki temu odkryję?”.

### 6.5 Walka

Sekcja Walka obejmuje:

- PvE;
- asynchroniczne PvP;
- wydarzenia i specjalne zasady;
- ustawianie drużyny obronnej;
- konfigurację strategii automatycznej;
- przygotowanie loadoutu technik;
- raporty i powtórki;
- ranking i sezon;
- tryb treningowy;
- wieżę, próby, bossów i survival.

Na pierwszym ekranie należy rozdzielić cele użytkownika:

- „Chcę poćwiczyć”;
- „Chcę zdobyć nagrody PvE”;
- „Chcę walczyć z innymi”;
- „Chcę przeanalizować poprzednią walkę”.

### 6.6 Dziennik

Dziennik jest centrum wiedzy i długoterminowego postępu.

Podsekcje:

- **Gatunki**;
- **Ewolucje**;
- **Techniki**;
- **Badania**;
- **Archiwum partnerów**;
- **Wspomnienia**;
- **Regiony i odkrycia**;
- **Osiągnięcia**.

Dziennik powinien wyraźnie rozróżniać:

- informacje nieznane;
- informacje zauważone;
- hipotezy;
- odkryte wskazówki;
- wymagania zawężone;
- wiedzę opanowaną.

Nieznane dane nie mogą być prezentowane jako zwykłe puste pola. Powinny wskazywać, w jaki sposób można dowiedzieć się więcej.

### 6.7 Menu użytkownika

Menu pod awatarem obejmuje:

- profil gracza;
- osiągnięcia i tytuły;
- powiadomienia;
- skrzynkę systemową;
- ustawienia;
- dostępność;
- pomoc i tutoriale;
- informacje o połączeniu;
- wylogowanie.

Waluty, zasoby i poziom konta mogą być widoczne w nagłówku, ale nie powinny dominować nad partnerem i bieżącym kontekstem.

## 7. Nawigacja mobilna

### 7.1 Dolny pasek nawigacji

Na telefonie stale widoczny dolny pasek zawiera pięć pozycji:

```text
Habitat | Partnerzy | Wyprawy | Walka | Dziennik
```

Zasady:

- aktywna pozycja ma ikonę, etykietę i wyraźny stan zaznaczenia;
- etykiety nigdy nie znikają całkowicie;
- pasek nie może być zastąpiony gestami wymagającymi odkrycia;
- znaczniki na ikonach służą tylko zdarzeniom wymagającym uwagi;
- nie pokazujemy liczników dla zwykłych, powtarzalnych nagród;
- powrót do aktywnej zakładki przewija główny widok na początek;
- ponowne kliknięcie Habitat przywraca główną scenę partnera.

### 7.2 Nagłówek mobilny

Nagłówek zawiera zależnie od ekranu:

- tytuł lub nazwę aktywnego partnera;
- przycisk powrotu dla poziomów szczegółowych;
- ikonę powiadomień;
- awatar użytkownika;
- status synchronizacji tylko wtedy, gdy jest istotny.

Nie należy stale pokazywać wszystkich zasobów. Saldo potrzebne do danej akcji jest pokazywane przy jej koszcie, a pełny portfel znajduje się w profilu lub ekranie zasobów.

### 7.3 Zachowanie przycisku Wstecz

Na urządzeniach mobilnych i w przeglądarce:

1. zamyka otwarty panel dolny lub modal;
2. wychodzi z trybu wyboru;
3. wraca z ekranu szczegółowego do listy z zachowaniem filtrów i pozycji przewinięcia;
4. wraca do poprzedniej głównej sekcji;
5. nie porzuca niezapisanych zmian bez ostrzeżenia.

## 8. Nawigacja desktopowa i tabletowa

### 8.1 Lewy panel nawigacyjny

Na desktopie główne obszary znajdują się w pionowym panelu:

```text
Digital Realms

Habitat
Partnerzy
Wyprawy
Walka
Dziennik

[aktywne wydarzenie]

Profil
Ustawienia
```

Panel może być zwijany do ikon, ale etykiety powinny pojawiać się po najechaniu i pozostawać dostępne dla klawiatury oraz czytników ekranu.

### 8.2 Górny pasek

Górny pasek może zawierać:

- breadcrumbs dla głębokich ekranów;
- globalne wyszukiwanie w Dzienniku i bibliotece;
- powiadomienia;
- status połączenia;
- awatar gracza;
- kontekstowe zasoby.

### 8.3 Układ wielokolumnowy

Desktop wykorzystuje przestrzeń do równoczesnego pokazania kontekstu, ale nie powinien zmieniać logiki aplikacji.

Przykłady:

- lista partnerów po lewej, szczegóły wybranego partnera po prawej;
- mapa wypraw po lewej, karta wybranej wyprawy po prawej;
- lista technik po lewej, loadout i opis efektu po prawej;
- drzewo ewolucji na środku, panel wskazówek i postępu z boku.

Na telefonie te same elementy stają się kolejnymi ekranami lub panelami dolnymi.

## 9. Mapa tras aplikacji

Proponowana struktura tras frontendowych:

```text
/
/login
/onboarding

/habitat
/habitat/edit
/habitat/projects
/habitat/object/:objectId

/partners
/partners/:partnerId
/partners/:partnerId/care
/partners/:partnerId/development
/partners/:partnerId/loadout
/partners/:partnerId/history
/partners/:partnerId/legacy
/partners/teams

/expeditions
/expeditions/region/:regionId
/expeditions/prepare/:expeditionId
/expeditions/active/:runId
/expeditions/report/:runId
/expeditions/history

/battle
/battle/pve
/battle/pve/:challengeId
/battle/pvp
/battle/pvp/defence
/battle/pvp/season
/battle/prepare/:modeId
/battle/result/:battleId
/battle/replay/:battleId

/journal
/journal/species
/journal/species/:speciesId
/journal/evolutions
/journal/evolutions/:routeId
/journal/techniques
/journal/techniques/:techniqueId
/journal/research
/journal/partners
/journal/partners/:partnerId
/journal/regions
/journal/achievements

/profile
/notifications
/settings
/help
```

Trasy techniczne nie muszą być widoczne jako osobne strony w UI. Struktura ma zapewnić możliwość bezpośredniego linkowania, powrotu do poprzedniego stanu i odtworzenia widoku po odświeżeniu.

## 10. Ekran Habitat — główne doświadczenie

### 10.1 Układ podstawowy

Ekran składa się z pięciu warstw:

1. **Scena partnera** — największy element wizualny;
2. **Stan partnera** — krótka interpretacja, nie tabela;
3. **Akcje kontekstowe** — maksymalnie cztery najważniejsze;
4. **Bieżące aktywności** — wyprawa, projekt, raport, ewolucja;
5. **Ostatnie wydarzenia** — zwijana lista wspomnień i zmian.

Scena oraz stan środowiska należą do aktualnie wybranego partnera. Pozostali partnerzy w miejscach
wychowu zachowują własne, aktywne terraria; ich skróty są dostępne w sekcji Partnerzy.

Przykładowa hierarchia mobilna:

```text
[Nagłówek: Nova · Poziom 8]

[Scena habitatu i animowany partner]
[„Nova jest spokojna, ale zaczyna być głodna”]

[Głód] [Energia] [Czystość]
[Więź] [Nastrój]

[Nakarm] [Trenuj] [Interakcja] [Więcej]

[Wyprawa zakończona — zobacz raport]
[Badanie ewolucji: nowa wskazówka]

[Ostatnie wspomnienia]
```

### 10.2 Semantyczny opis stanu

Zamiast samych procentów interfejs pokazuje interpretację:

- „Najedzony”;
- „Lekko głodny”;
- „Potrzebuje uwagi”;
- „Wyczerpany po treningu”;
- „Spokojny”;
- „Podekscytowany wyprawą”;
- „Zestresowany częstymi walkami”.

Wartości liczbowe są dostępne po rozwinięciu szczegółów. Użytkownik zaawansowany może włączyć tryb dokładnych statystyk w ustawieniach.

### 10.3 Zachowanie partnera jako informacja

Animacja i zachowanie powinny wspierać komunikat, ale nigdy nie być jedynym źródłem informacji.

Przykłady:

- spoglądanie na stację żywienia przy głodzie;
- wolniejsze ruchy przy zmęczeniu;
- zainteresowanie nowym obiektem habitatu;
- reakcja na ulubione jedzenie;
- unikanie nielubianego treningu;
- podejście do gracza po wzroście więzi;
- nietypowa cisza przy chorobie.

### 10.4 Tryb szczegółów kondycji

Panel szczegółów pokazuje:

- aktualne wartości;
- trend;
- przewidywany czas do kolejnego istotnego progu;
- źródła modyfikatorów;
- ostatnie działania wpływające na stan;
- możliwe konsekwencje;
- zalecane, lecz nie wymuszone działania.

Przykład:

```text
Energia: 34/100 — niska
Trend: +4 na godzinę podczas odpoczynku
Wpływy:
+ wygodne legowisko
- intensywny trening
- lekka kontuzja
```

Nie pokazujemy fałszywie dokładnych prognoz, jeśli stan zależy od losowego zdarzenia lub niejawnej reguły.

## 11. Szczegóły partnera

### 11.1 Zakładki

Ekran partnera ma pięć zakładek:

1. **Podsumowanie**
2. **Opieka**
3. **Rozwój**
4. **Loadout**
5. **Historia**

Zakładka **Dziedzictwo** pojawia się jako osobna sekcja w Historii, gdy partner posiada powiązania rodowe, wykorzystane wskrzeszenie, emeryturę lub memoriał.

### 11.2 Podsumowanie

Pokazuje:

- portret i pseudonim;
- gatunek i etap;
- osobowość;
- więź;
- główną rolę walki;
- aktualny stan;
- gotowość do aktywności;
- najważniejszy bieżący cel;
- skróty do opieki, rozwoju i loadoutu.

### 11.3 Opieka

Pokazuje:

- pełną kondycję;
- dietę i preferencje;
- dostępne posiłki;
- rodzaje treningu;
- odpoczynek i harmonogram snu;
- zdrowie, urazy i leczenie;
- nastrój i stres;
- historię ostatnich działań.

Akcje żywienia i treningu korzystają z kart porównawczych, a nie z surowej listy.

### 11.4 Rozwój

Pokazuje:

- poziom i doświadczenie;
- profil treningowy;
- rozwój osobowości;
- więź i odblokowane interakcje;
- potencjalne ścieżki ewolucji;
- odkryte wskazówki;
- gotowość do ewolucji;
- nieodwracalne decyzje.

### 11.5 Loadout

Pokazuje:

- cztery aktywne techniki;
- cechę pasywną;
- rolę i archetyp;
- koszt energii, cooldown i priorytet;
- pokrycie funkcji drużyny;
- potencjalne konflikty technik;
- symulowany profil zachowania;
- oddzielne konfiguracje dla PvE, PvP i wybranych wydarzeń, jeśli system je odblokuje.

### 11.6 Historia

Oś czasu obejmuje:

- wyklucie;
- ważne działania opieki;
- odkrycie cech osobowości;
- kamienie milowe więzi;
- ewolucje;
- pierwsze użycia technik;
- ważne walki;
- wyprawy;
- urazy i wskrzeszenie;
- przejście do biblioteki;
- emeryturę, memoriał lub uwolnienie.

Historia ma charakter emocjonalny i narracyjny, nie audytowy. Dokładny log techniczny pozostaje wewnętrzny.

## 12. UX opieki i znaczących wyborów

### 12.1 Wybór jedzenia

Karta jedzenia pokazuje:

- przewidywany wpływ na głód;
- energię;
- wagę;
- nastrój;
- stres;
- preferencję partnera;
- wpływ na rozwój lub aktualny cel;
- koszt i dostępność.

Interfejs powinien tłumaczyć kompromisy:

```text
Posiłek proteinowy
+ duży postęp treningu siłowego
+ umiarkowane nasycenie
- niewielki wzrost stresu u partnerów o spokojnej osobowości
```

Po wyborze nie pokazujemy wyłącznie animacji „+20”. Pokazujemy krótką reakcję partnera i zmianę istotnych trendów.

### 12.2 Wybór treningu

Karta treningu zawiera:

- rozwijaną zdolność;
- koszt energii;
- przewidywane zmęczenie;
- wpływ na stres;
- preferencję partnera;
- wpływ na osobowość;
- powiązane wskazówki ewolucyjne;
- ryzyko urazu przy złym stanie.

Przed niekorzystną decyzją interfejs ostrzega, ale nie blokuje jej, jeśli zasady gry na nią pozwalają.

### 12.3 Szybkie akcje i akcje zaawansowane

Na ekranie Habitat dostępne są szybkie, bezpieczne akcje. Pełne porównanie opcji znajduje się w ekranie Opieka.

Przykład:

- szybkie „Podaj zwykły posiłek”;
- „Wybierz posiłek” otwierające pełną listę;
- szybki „Lekki trening”;
- „Zaplanuj trening” otwierający szczegóły.

Użytkownik może wyłączyć szybkie akcje, jeśli chce każdorazowo zatwierdzać wybór.

## 13. UX osobowości i więzi

### 13.1 Stopniowe ujawnianie osobowości

Osobowość nie powinna być natychmiast widoczna jako komplet liczb. Interfejs prowadzi od obserwacji do interpretacji:

1. zachowanie partnera;
2. krótkie notatki, np. „często wybiera ryzykowne ćwiczenia”;
3. ujawnienie dominującej cechy;
4. dokładniejszy profil po zbudowaniu więzi lub przeprowadzeniu obserwacji;
5. pełne dane w trybie zaawansowanym.

### 13.2 Widok więzi

Więź nie jest wyłącznie paskiem doświadczenia. Ekran pokazuje:

- aktualny poziom relacji;
- ostatnie wspólne wydarzenia;
- działania, które ją budują;
- odblokowane zachowania;
- preferencje partnera;
- możliwe następne kamienie milowe bez ujawniania tajnych warunków.

### 13.3 Brak kar za „złą osobowość”

Interfejs nie może sugerować, że jedna osobowość jest obiektywnie lepsza. Cechy powinny być opisywane jako styl i konsekwencje, nie jako jakość moralna.

Przykład:

- „Ostrożny — rzadziej wybiera ryzykowne działania, lepiej reaguje na obronne strategie”;
- nie: „Tchórzliwy — gorsza cecha”.

## 14. UX ewolucji i odkrywania wskazówek

### 14.1 Drzewo ewolucji

Drzewo powinno pokazywać:

- aktualny gatunek;
- znane połączenia;
- sylwetki nieznanych gatunków;
- poziom wiedzy o każdej trasie;
- informację, skąd pochodzi badanie;
- stan bieżącego partnera względem poznanych wymagań.

Nieznane połączenie może mieć jedną z etykiet:

- „Niezaobserwowane”;
- „Ślady nieznanej trasy”;
- „Za mało danych”;
- „Warunki częściowo poznane”.

### 14.2 Karta ścieżki ewolucji

Karta rozdziela:

- potwierdzone wymagania;
- silne hipotezy;
- ogólne wskazówki;
- elementy całkowicie nieznane;
- aktualny postęp partnera;
- źródła dalszych badań.

Przykład:

```text
Potwierdzone
✓ niski poziom błędów opieki
✓ etap Champion

Silne wskazówki
• rozwój dyscypliny ma znaczenie
• prawdopodobnie wymagane doświadczenie bojowe

Nieznane
• jeden dodatkowy warunek

Jak zdobyć dane
• obserwuj ten gatunek w ruinach sieci
• walcz z przeciwnikiem używającym technik obronnych
```

### 14.3 Stan gotowości

Interfejs nie pokazuje wyłącznie „0/1”. Możliwe stany:

- nieznany;
- jeszcze nieosiągalny;
- rozwijany;
- bliski spełnienia;
- kwalifikujący się;
- zablokowany przez decyzję lub stan;
- gotowy do wyboru.

Jeśli kilka tras jest dostępnych, użytkownik otrzymuje porównanie konsekwencji, ale gra nie powinna zdradzać wszystkich przyszłych statystyk i technik.

### 14.4 Moment ewolucji

Ewolucja jest pełnoekranowym wydarzeniem z możliwością pominięcia lub skrócenia animacji.

Przed zatwierdzeniem:

- pokazujemy wybraną trasę;
- informujemy o nieodwracalności;
- wymieniamy zachowywane elementy: osobowość, więź, wspomnienia, wybrane techniki;
- pokazujemy zmianę roli i stylu;
- nie zasypujemy użytkownika pełnym arkuszem statystyk.

Po ewolucji:

- prezentujemy nową formę;
- zapisujemy wspomnienie;
- pokazujemy odblokowane informacje w Dzienniku;
- proponujemy obejrzenie nowych możliwości zamiast natychmiastowego przekierowania do kolejnej nagrody.

## 15. UX biblioteki partnerów

### 15.1 Widok biblioteki

Biblioteka używa kart lub zwartej listy zależnie od rozmiaru ekranu i preferencji użytkownika.

Każda karta pokazuje:

- portret;
- pseudonim;
- gatunek i etap;
- dominującą osobowość;
- więź;
- role;
- dostępność;
- aktualne przypisanie;
- stan wskrzeszenia;
- ostrzeżenie o blokadzie.

### 15.2 Filtry

Filtry:

- etap;
- typ;
- rola;
- osobowość;
- dostępność;
- gotowość do PvP;
- gotowość do wyprawy;
- posiadający niewykorzystane wskrzeszenie;
- ulubieni;
- emerytowani i memoriały.

Wybrane filtry i sortowanie powinny być zachowywane podczas przechodzenia do szczegółów i powrotu.

### 15.3 Limit miejsc

Limit biblioteki jest widoczny jako informacja, nie presja:

```text
6 z 8 miejsc zajętych
```

Po osiągnięciu limitu aplikacja wyjaśnia dostępne opcje:

- aktywuj innego partnera;
- odblokuj miejsce poprzez progresję;
- przejdź na emeryturę;
- utwórz memoriał po śmierci;
- uwolnij partnera jako decyzję ostateczną.

Nie wolno sugerować uwolnienia jako domyślnego rozwiązania.

### 15.4 Aktywacja i zapisanie

Proces zmiany aktywnego partnera pokazuje:

- aktualnego i nowego partnera;
- czas lub koszt przygotowania;
- wpływ na trwające aktywności;
- stan habitatu;
- zachowanie bieżącego partnera;
- potwierdzenie dopiero wtedy, gdy istnieje koszt lub cooldown.

## 16. UX wypraw

### 16.1 Mapa regionów

Mapa jest wizualnym wejściem, ale posiada alternatywną listę dostępną dla klawiatury i czytnika ekranu.

Każdy region pokazuje:

- poziom odkrycia;
- aktualne zagrożenia;
- dostępne wyprawy;
- dominujące rodziny gatunków;
- oczekujące raporty;
- wydarzenia czasowe;
- wymagania odblokowania.

### 16.2 Wybór wyprawy

Karta wyprawy pokazuje:

- cel;
- czas;
- poziom ryzyka;
- zalecaną wielkość zespołu;
- rekomendowane role i zdolności;
- możliwe rodzaje nagród;
- potencjalne odkrycia;
- konsekwencje porażki;
- informację, czy aplikacja musi pozostać otwarta — zawsze „nie”.

### 16.3 Kreator przygotowania

Proces przygotowania jest podzielony na kroki:

1. wybór wyprawy;
2. wybór partnerów;
3. sprawdzenie pokrycia zdolności;
4. wybór zapasów;
5. podsumowanie ryzyka;
6. wysłanie.

Na desktopie kroki mogą być widoczne równocześnie. Na telefonie działają jak krótki kreator z możliwością cofania bez utraty wyboru.

### 16.4 Wskaźnik pokrycia zespołu

Zamiast jednej liczby „mocy” interfejs pokazuje kompetencje:

```text
Walka: dobra
Nawigacja: słaba
Analiza: bardzo dobra
Leczenie: brak
Odporność na mróz: dobra
```

Braki są komunikowane jako ryzyko i potencjalna historia, nie zawsze jako blokada.

### 16.5 Trwająca wyprawa

Widok aktywnej wyprawy pokazuje:

- czas zakończenia;
- skład;
- znane etapy;
- aktualny status bez symulowania fałszywego czasu rzeczywistego;
- możliwość anulowania tylko zgodnie z zasadami;
- brak manipulacyjnych powiadomień zachęcających do przyspieszania.

### 16.6 Raport wyprawy

Raport ma formę czytelnej sekwencji wydarzeń:

1. wprowadzenie;
2. ważne decyzje zespołu;
3. spotkania;
4. zdobyte dane badawcze;
5. nagrody;
6. zmiany partnerów;
7. nowe wspomnienia;
8. rekomendowane dalsze działania.

Użytkownik może:

- obejrzeć skróconą wersję;
- rozwinąć pełną historię;
- przejść do nowo odkrytego gatunku;
- porównać nowe wskazówki ewolucyjne;
- powtórzyć przygotowanie z poprzednim składem.

## 17. UX walki i loadoutów

### 17.1 Centrum walki

Ekran startowy zawiera cztery duże ścieżki:

- **Trening** — bezpieczne testowanie loadoutu;
- **PvE** — wyzwania i progresja;
- **PvP** — ataki, obrona i sezon;
- **Raporty** — analiza wyników i powtórki.

Aktualne wydarzenie może być promowane jako karta kontekstowa, nie nowa główna zakładka.

### 17.2 Edytor loadoutu

Edytor pokazuje:

- cztery sloty technik;
- pasywną cechę;
- rolę partnera;
- rozkład kosztów energii;
- pokrycie kategorii: obrażenia, obrona, kontrola, wsparcie;
- efekty statusowe;
- cooldowny;
- zależności między technikami;
- ostrzeżenia o braku legalności w wybranym trybie.

Techniki mogą być filtrowane po:

- kategorii;
- koszcie;
- statusie;
- roli;
- celu;
- etapie;
- dostępności w trybie;
- nowości.

### 17.3 Opis techniki

Opis powinien mieć dwie warstwy:

**Warstwa czytelna:**

```text
Zadaje średnie obrażenia. Jeśli cel płonie, usuwa jeden ładunek Płonięcia i przywraca energię użytkownikowi.
```

**Warstwa dokładna:**

- moc;
- celność;
- koszt;
- cooldown;
- kolejność efektów;
- warunki;
- stacking;
- tagi;
- różnice dla aktualnego rulesetu.

### 17.4 Role bojowe

Role mają ikonę, nazwę i krótki opis funkcji:

- Striker;
- Defender;
- Controller;
- Disruptor;
- Support;
- Sustainer;
- Specialist.

Interfejs powinien mówić, co rola wnosi do zespołu, a nie narzucać „poprawnej” kompozycji.

### 17.5 Efekty statusowe

Każdy status posiada:

- ikonę;
- nazwę;
- kategorię;
- pozostały czas lub liczbę tur;
- liczbę ładunków;
- źródło;
- opis działania;
- regułę nakładania;
- możliwość usunięcia lub kontrę, jeśli wiedza gracza na to pozwala.

Kolor jest wsparciem, nie jedynym rozróżnieniem. Beneficial, harmful, neutral i field mają różne kształty ikon i etykiety.

### 17.6 Przygotowanie PvP

Przed atakiem użytkownik widzi:

- dozwolony format;
- publiczne informacje o obronie;
- ograniczenia sezonu;
- własną drużynę;
- potencjalne słabości kompozycji;
- przewidywany przedział ryzyka bez fałszywej gwarancji zwycięstwa;
- koszt wejścia, jeśli istnieje;
- możliwe nagrody.

### 17.7 Drużyna obronna i strategia

Konfiguracja obrony obejmuje:

- partnerów;
- loadouty;
- kolejność lub pozycje;
- priorytety strategii;
- reguły reagowania;
- podgląd zachowania w symulacji;
- datę ostatniej aktualizacji snapshotu.

Strategia jest budowana z czytelnych reguł:

```text
1. Gdy zdrowie spadnie poniżej 35%, użyj leczenia.
2. Usuń Stun lub Silence, jeśli możliwe.
3. Jeśli cel ma znacznik Exposed, użyj techniki o tagu Finisher.
4. W przeciwnym razie zachowaj minimum 25 energii.
5. Użyj najtańszej dostępnej techniki ofensywnej.
```

### 17.8 Raport walki

Raport ma trzy poziomy:

1. **Wynik** — zwycięstwo, porażka, nagrody, badania;
2. **Najważniejsze momenty** — przełamanie, kontratak, kluczowy status;
3. **Pełny log** — każda akcja, koszt, efekt i trigger.

Użytkownik może przejść bezpośrednio z wydarzenia do:

- opisu techniki;
- statusu;
- partnera;
- gatunku przeciwnika;
- nowej wskazówki ewolucyjnej.

### 17.9 Powtórka

Powtórka jest prezentacją deterministycznego logu, nie filmem zapisanym na serwerze.

Sterowanie:

- odtwórz/pauza;
- prędkość;
- następne wydarzenie;
- filtr ważnych wydarzeń;
- tryb tekstowy;
- pominięcie animacji;
- przejście do konkretnej tury.

## 18. UX Dziennika

### 18.1 Ekran główny

Dziennik pokazuje:

- ostatnie odkrycia;
- badania bliskie kolejnego progu;
- nowo poznane techniki;
- trasy wymagające konkretnej obserwacji;
- ostatnie ważne wspomnienia;
- procenty kolekcji rozdzielone według kategorii.

Nie należy przedstawiać jednego globalnego procentu jako jedynego celu.

### 18.2 Karta gatunku

Karta zawiera:

- status wiedzy;
- portret lub sylwetkę;
- etap i typ;
- zaobserwowane role;
- znane techniki;
- środowiska spotkań;
- powiązania ewolucyjne;
- historię obserwacji;
- własnych partnerów tego gatunku;
- cele mistrzostwa;
- sugestie dalszych badań.

### 18.3 Wiedza a prywatne informacje PvP

Dziennik może ujawniać typowe zachowania gatunku, ale nie prywatny loadout konkretnego przeciwnika przed walką. Interfejs powinien jasno rozróżniać:

- wiedzę gatunkową;
- informacje publiczne o drużynie;
- dane poznane podczas konkretnej walki;
- prywatne konfiguracje gracza.

### 18.4 Archiwum partnerów

Archiwum jest filtrowaną kolekcją indywidualnych historii. Zawiera:

- aktywnych partnerów;
- bibliotekę;
- emerytowanych;
- memoriały;
- uwolnionych w formie ograniczonego zapisu;
- linie dziedziczenia.

Każdy wpis ma oś czasu i kartę do udostępnienia bez ujawniania danych konta.

## 19. UX habitatu i personalizacji

### 19.1 Dwa tryby

Habitat ma dwa wyraźnie rozdzielone tryby:

- **Tryb życia** — partner, opieka i interakcje;
- **Tryb aranżacji** — układ, obiekty i projekty.

Przypadkowe przesuwanie obiektów w trybie życia jest niemożliwe.

### 19.2 Tryb aranżacji

Interfejs oferuje:

- katalog obiektów;
- filtry funkcjonalne i wizualne;
- podgląd przed umieszczeniem;
- przyciąganie do siatki;
- cofanie i ponawianie;
- informację o budżecie funkcjonalnym;
- ostrzeżenia o konflikcie;
- zapis wersji roboczej;
- przywrócenie ostatnio zapisanej wersji.

Pierwsza funkcjonalna wersja używa czterech jednoznacznych slotów zamiast swobodnej fizyki:

- klimat — np. lampa grzewcza albo chłodzenie;
- wilgotność — np. nawilżacz albo osuszacz;
- oświetlenie — np. panel dzienny albo przyciemnienie;
- teren i woda — np. płytki basen albo sucha platforma.

Interfejs zawsze pokazuje wynikowe warunki, preferowany zakres gatunku, poziom komfortu oraz źródło
każdej zmiany. Schowanie obiektu usuwa jego aktywny wpływ, ale nie usuwa go z kolekcji. Przeniesienie
partnera do biblioteki zachowuje układ i wyraźnie oznacza efekty jako wstrzymane.

### 19.3 Rozdzielenie kosmetyki i funkcji

Każdy obiekt ma widoczne oznaczenie:

- kosmetyczny;
- interaktywny;
- funkcjonalny;
- projekt;
- pamiątka.

Jeśli obiekt daje efekt, UI pokazuje jego dokładne źródło i obowiązujące limity.

### 19.4 Projekty habitatu

Karta projektu pokazuje:

- cel;
- wygląd po ukończeniu;
- funkcję;
- wymagane zasoby;
- źródła zasobów;
- czas;
- postęp;
- możliwość anulowania;
- informację o zwrotach.

### 19.5 Preferencje partnera

Partner może reagować na styl habitatu, ale interfejs nie powinien zmuszać użytkownika do dekorowania pod jedną „poprawną” konfigurację.

Preferencje oferują:

- unikalne animacje;
- drobne korzyści relacyjne;
- wspomnienia;
- zadania kosmetyczne;
- opcjonalne cele kolekcjonerskie.

Warunki biologiczne są osobną warstwą od gustu kosmetycznego. Gatunek może mieć zalecany zakres
temperatury, wilgotności, światła i wody wpływający na komfort, ewolucję i tempo biologicznego
starzenia, ale UI nie ujawnia ukrytych wag tras ewolucji ani dokładnej daty śmierci.

## 20. UX śmierci, wskrzeszenia, emerytury i uwolnienia

### 20.1 Śmierć partnera

Ekran śmierci powinien być spokojny i czytelny. Nie należy natychmiast prezentować sklepu, waluty ani presji czasowej.

Pokazuje:

- partnera;
- długość wspólnej historii;
- ważne wspomnienia;
- przyczynę śmierci w delikatnym języku;
- dostępne decyzje;
- informację o zachowywanych postępach.

### 20.2 Jednorazowe wskrzeszenie

Jeśli wskrzeszenie jest dostępne, użytkownik widzi:

- że można użyć go tylko raz dla tej tożsamości;
- wymagania;
- stan po powrocie;
- okres regeneracji;
- elementy zachowane;
- nieodwracalność wykorzystania możliwości.

Potwierdzenie wymaga świadomego działania, ale nie manipulacyjnego odliczania.

### 20.3 Brak dostępnego wskrzeszenia

Interfejs nie pokazuje przycisku wyglądającego na dostępny. Zamiast tego przedstawia:

- memoriał;
- dziedzictwo;
- emeryturę zapisu;
- możliwość rozpoczęcia nowego pokolenia;
- zachowane odkrycia i wspomnienia.

### 20.4 Emerytura

Emerytura jest pozytywną decyzją dla żyjącego partnera, którego gracz nie chce już aktywnie rozwijać. Wpis pozostaje w archiwum i może zasilać ograniczone dziedzictwo zgodnie z zasadami.

### 20.5 Uwolnienie

Uwolnienie jest nieodwracalne. Proces:

1. ekran konsekwencji;
2. podsumowanie historii;
3. lista elementów zachowanych i traconych;
4. wymagane wpisanie pseudonimu lub przytrzymanie przycisku;
5. końcowe potwierdzenie serwerowe;
6. komunikat zakończenia bez sugestii natychmiastowego powtórzenia.

Uwolnienie nigdy nie jest domyślnym przyciskiem ani akcją dostępną bezpośrednio z karty listy.

## 21. Onboarding

### 21.1 Cel onboardingu

Po pierwszej sesji użytkownik powinien:

- rozumieć rolę habitatu;
- wybrać i wykluć startera;
- wykonać jedną akcję opieki;
- zauważyć, że wybory wpływają na rozwój;
- poznać Dziennik;
- rozpocząć pierwszą krótką aktywność;
- wiedzieć, że nie musi pozostawiać gry otwartej.

### 21.2 Zasada „ucz przez działanie”

Tutorial nie powinien być serią kilkunastu modalnych komunikatów. Każdy krok wprowadza jeden system w naturalnym kontekście.

Przykładowy przebieg:

1. krótkie przedstawienie habitatu;
2. wybór jaja z informacją o stylu, nie pełnych statystykach;
3. wyklucie;
4. nadanie pseudonimu;
5. odczytanie pierwszej potrzeby partnera;
6. wybór między dwoma posiłkami;
7. reakcja osobowości;
8. pierwsza notatka w Dzienniku;
9. krótki trening lub symulacja;
10. zapowiedź wypraw i ewolucji.

### 21.3 Odblokowywanie nawigacji

W pierwszych minutach wszystkie główne zakładki mogą być widoczne, ale niedostępne obszary powinny mieć jasne wyjaśnienie i warunek odblokowania.

Nie ukrywamy całej struktury gry do momentu odblokowania, ponieważ utrudnia to zrozumienie długoterminowego celu.

### 21.4 Pomoc kontekstowa

Po tutorialu użytkownik ma dostęp do:

- krótkich objaśnień na ekranie;
- słownika terminów;
- powtórzenia tutoriala;
- trybu podpowiedzi;
- opisu statusów i efektów;
- sekcji „Dlaczego to się wydarzyło?” przy wynikach.

## 22. Powrót do gry

### 22.1 Podsumowanie od ostatniej wizyty

Po dłuższej nieobecności aplikacja pokazuje jedno skonsolidowane podsumowanie:

- istotne zmiany partnera;
- zakończone wyprawy;
- raporty walk;
- nowe wskazówki;
- ukończone projekty;
- zdarzenia krytyczne;
- rzeczy, które nie wymagają działania.

Użytkownik może zamknąć podsumowanie i wrócić do niego z powiadomień.

### 22.2 Bez kary informacyjnej

Nie należy pokazywać serii kilkunastu modalnych okien. Wszystkie zmiany są grupowane w osi czasu i oznaczone priorytetem.

### 22.3 Powrót po długiej przerwie

Aplikacja oferuje:

- krótkie przypomnienie głównej pętli;
- stan partnera z wyjaśnieniem;
- bezpieczną akcję powrotu;
- ponowne przedstawienie zmienionych systemów;
- brak natychmiastowej ekspozycji na ranking i wydarzenia czasowe.

## 23. Powiadomienia

### 23.1 Priorytety

Powiadomienia dzielą się na:

- **krytyczne** — partner wymaga istotnej uwagi;
- **ważne** — zakończona wyprawa, dostępna ewolucja, wynik walki;
- **informacyjne** — projekt ukończony, nowe badanie, wydarzenie;
- **społecznościowe** — przyszłe zaproszenia i wiadomości.

### 23.2 Zasady badge’y

Badge jest używany tylko, gdy istnieje nowa informacja lub decyzja. Nie oznacza:

- rutynowej darmowej nagrody;
- zadania, które można wykonać nieskończenie wiele razy;
- elementu promocyjnego;
- systemu, którego użytkownik świadomie nie używa.

### 23.3 Centrum powiadomień

Powiadomienia są grupowane według zdarzenia i prowadzą bezpośrednio do właściwego kontekstu.

Przykład:

```text
Nowa wskazówka o ewolucji
Podczas walki z gatunkiem X zebrano dane o jego zachowaniu obronnym.
[Otwórz trasę] [Zobacz walkę]
```

### 23.4 Ustawienia

Użytkownik może ustawić:

- godziny ciszy;
- wyłącznie krytyczne;
- podsumowanie dzienne;
- kategorie;
- kanały;
- strefę czasową;
- powiadomienia dla konkretnego partnera lub aktywności.

## 24. Stany interfejsu

Każdy ekran powinien mieć zaprojektowane stany:

- pierwsze użycie;
- pusty;
- ładowanie;
- częściowe dane;
- brak połączenia;
- ponowne łączenie;
- konflikt lub nieaktualne dane;
- brak uprawnień;
- zablokowane przez aktywność;
- błąd walidacji;
- błąd serwera;
- pomyślne zakończenie;
- brak wyników filtrów;
- zakończony lub archiwalny rekord.

### 24.1 Loading

Zamiast globalnego spinnera:

- struktura strony pojawia się od razu;
- używamy skeletonów odpowiadających docelowej zawartości;
- wcześniej zsynchronizowane dane pozostają widoczne z oznaczeniem odświeżania;
- akcje zależne od autorytatywnego stanu są czasowo blokowane z wyjaśnieniem.

### 24.2 Realtime i synchronizacja

Stan połączenia jest dyskretny, dopóki nie wpływa na działanie.

Możliwe komunikaty:

- „Połączono” — zwykle ukryty;
- „Ponowne łączenie…”;
- „Wyświetlasz ostatnio zsynchronizowane dane”;
- „Akcja zostanie wysłana po odzyskaniu połączenia” tylko dla bezpiecznych komend;
- „Ta akcja wymaga połączenia” dla walk, kosztów i decyzji nieodwracalnych.

### 24.3 Optymistyczny interfejs

Można optymistycznie prezentować:

- animację kliknięcia;
- lokalne ułożenie elementów habitatu przed zapisem;
- zaznaczenie technik;
- filtry i sortowanie.

Nie należy optymistycznie zatwierdzać:

- zużycia przedmiotów;
- wyników walk;
- ewolucji;
- wskrzeszenia;
- uwolnienia;
- nagród;
- badań;
- rozpoczęcia wyprawy.

### 24.4 Komunikaty błędów

Błąd powinien odpowiadać na trzy pytania:

1. Co się nie udało?
2. Dlaczego, jeśli można to bezpiecznie ujawnić?
3. Co użytkownik może zrobić dalej?

Przykład:

```text
Nie udało się rozpocząć wyprawy.
Partner Nova jest już używany w nierozstrzygniętej walce obronnej.
[Otwórz walkę] [Wybierz innego partnera]
```

## 25. Modal, panel dolny czy osobny ekran

### 25.1 Panel dolny

Używany dla:

- szybkiego wyboru jedzenia;
- krótkiego opisu statusu;
- potwierdzenia prostej akcji;
- filtrów;
- wyboru jednego elementu;
- szczegółów niewymagających trwałego URL.

### 25.2 Modal

Używany oszczędnie dla:

- decyzji wymagających pełnej uwagi;
- potwierdzenia kosztu;
- ostrzeżeń o nieodwracalności;
- krótkich rezultatów, które nie wymagają nawigacji.

### 25.3 Osobny ekran

Używany dla:

- szczegółów partnera;
- przygotowania wyprawy;
- edycji loadoutu;
- raportu walki;
- drzewa ewolucji;
- wpisu w Dzienniku;
- wskrzeszenia, emerytury i uwolnienia;
- aranżacji habitatu.

## 26. Wyszukiwanie, filtrowanie i sortowanie

### 26.1 Globalne wyszukiwanie

Na desktopie wyszukiwanie może obejmować:

- partnerów;
- gatunki;
- techniki;
- statusy;
- regiony;
- wpisy pomocy.

Na telefonie jest dostępne wewnątrz Partnerów i Dziennika, a globalny wariant może być otwierany z menu użytkownika.

### 26.2 Filtry jako część stanu URL

Filtry ważnych list powinny być możliwe do odtworzenia po odświeżeniu i powrocie. Dotyczy to biblioteki, Dziennika, wypraw i raportów walk.

### 26.3 Brak wyników

Ekran wyjaśnia, czy:

- użytkownik nie posiada danych;
- filtry są zbyt wąskie;
- treść nie została jeszcze odkryta;
- system jest zablokowany;
- trwa wydarzenie ograniczające dostępność.

## 27. Kierunek wizualny

### 27.1 Tożsamość

Rekomendowany kierunek:

> retrofuturystyczne urządzenie cyfrowe połączone z żywym, osobistym habitatem.

Interfejs powinien łączyć:

- wyraźną geometrię cyfrowych urządzeń;
- miękkie, organiczne elementy środowiska;
- subtelne efekty danych i transmisji;
- czytelne, współczesne komponenty;
- opcjonalny tryb klasycznego urządzenia jako skórkę prezentacyjną.

Nie należy kopiować identyfikacji konkretnej istniejącej marki lub franczyzy.

### 27.2 Warstwy wizualne

- **świat i habitat** — ilustracyjny, emocjonalny;
- **system gry** — czysty i funkcjonalny;
- **dane badawcze** — techniczny, skanowany charakter;
- **walka** — wyższy kontrast i rytm;
- **wspomnienia** — spokojniejsza, bardziej narracyjna prezentacja.

### 27.3 Kolor

Kolory powinny pełnić role semantyczne:

- neutralny interfejs;
- akcja główna;
- sukces;
- ostrzeżenie;
- zagrożenie;
- informacja;
- więź;
- badanie;
- PvP;
- PvE.

Każdy status i stan posiada tekst lub ikonę. Kolor nigdy nie jest jedynym nośnikiem.

### 27.4 Typografia

System powinien używać:

- bardzo czytelnego fontu interfejsowego;
- opcjonalnego fontu ekspozycyjnego dla tytułów i urządzeń;
- cyfr tabelarycznych dla raportów i statystyk;
- skali typograficznej zachowującej czytelność przy powiększeniu 200%;
- krótkich linii tekstu na telefonie.

### 27.5 Ikony

Ikony muszą być spójne, opisane etykietami i mieć warianty dla stanów:

- zwykły;
- aktywny;
- zablokowany;
- ostrzegawczy;
- nieznany;
- ukończony.

Statusy bojowe wymagają unikalnych sylwetek, nie tylko innych kolorów tej samej ikony.

## 28. System komponentów

Minimalny zestaw komponentów projektowych:

### Nawigacja

- dolny pasek mobilny;
- sidebar desktopowy;
- nagłówek kontekstowy;
- breadcrumbs;
- zakładki;
- segmented control;
- menu użytkownika.

### Partner

- `PartnerPortrait`;
- `PartnerCard`;
- `PartnerStateSummary`;
- `NeedIndicator`;
- `MoodBadge`;
- `BondIndicator`;
- `PersonalitySummary`;
- `PartnerAvailabilityBadge`;
- `PartnerTimeline`.

### Opieka

- `FoodChoiceCard`;
- `TrainingChoiceCard`;
- `CareImpactPreview`;
- `ConditionTrend`;
- `RecoveryPanel`.

### Ewolucja i badania

- `EvolutionTree`;
- `EvolutionRouteCard`;
- `ResearchLevel`;
- `EvidenceItem`;
- `UnknownDataPlaceholder`;
- `RequirementProgress`.

### Walka

- `TechniqueCard`;
- `TechniqueSlot`;
- `StatusChip`;
- `RoleBadge`;
- `EnergyCurve`;
- `StrategyRuleBuilder`;
- `BattleEventRow`;
- `BattleReplayControls`.

### Wyprawy

- `RegionCard`;
- `ExpeditionCard`;
- `CapabilityMatrix`;
- `RiskSummary`;
- `TeamPicker`;
- `SupplySlot`;
- `ExpeditionEventCard`.

### Habitat

- `HabitatScene`;
- `HabitatObjectCard`;
- `PlacementToolbar`;
- `FunctionalBudgetMeter`;
- `HabitatProjectCard`.

### Wspólne

- `EmptyState`;
- `ErrorState`;
- `OfflineBanner`;
- `LoadingSkeleton`;
- `ConfirmationDialog`;
- `IrreversibleActionDialog`;
- `RewardSummary`;
- `ContextualHelp`;
- `Toast`;
- `NotificationItem`.

## 29. Animacje i dźwięk

### 29.1 Zasady animacji

Animacja powinna:

- tłumaczyć zmianę stanu;
- wspierać charakter partnera;
- budować emocje przy ważnych wydarzeniach;
- nie opóźniać podstawowych akcji;
- być pomijalna;
- respektować `prefers-reduced-motion`.

### 29.2 Poziomy animacji

- mikrointerakcje: 100–250 ms;
- przejścia paneli: 200–350 ms;
- reakcje partnera: zależne od sceny;
- ewolucja i ważne wydarzenia: dłuższe, ale pomijalne;
- powtórki walk: kontrolowana prędkość.

### 29.3 Dźwięk

Dźwięk jest domyślnie dyskretny i niezależnie konfigurowalny:

- muzyka;
- efekty UI;
- partner;
- walka;
- powiadomienia.

Aplikacja nie może automatycznie uruchamiać głośnego dźwięku bez interakcji użytkownika.

## 30. Dostępność

Docelowy poziom: co najmniej WCAG 2.2 AA dla interfejsu aplikacji.

Wymagania:

- pełna obsługa klawiatury;
- logiczna kolejność fokusu;
- widoczny focus;
- semantyczne nagłówki;
- etykiety pól i ikon;
- alternatywy tekstowe dla mapy i grafów;
- kontrast tekstu i komponentów;
- brak informacji przekazywanej wyłącznie kolorem;
- obsługa powiększenia 200%;
- duże cele dotykowe, minimum około 44 × 44 px;
- redukcja ruchu;
- możliwość wyłączenia migotania i intensywnych efektów;
- napisy dla ważnych dźwięków;
- tryb dokładnych opisów walk;
- czytelna forma zegarów i odliczeń;
- komunikaty czasu także w formie absolutnej, np. „zakończy się dziś o 21:30”.

Drzewo ewolucji i mapa wypraw muszą mieć równoważny widok listy.

## 31. Responsywność

### 31.1 Telefon

- jedna główna kolumna;
- dolna nawigacja;
- panele dolne;
- pełnoekranowe kreatory;
- skrócone karty;
- gesty wyłącznie jako opcjonalne przyspieszenie.

### 31.2 Tablet

- sidebar lub dolna nawigacja zależnie od orientacji;
- dwa panele dla listy i szczegółu;
- większa scena habitatu;
- edycja loadoutu typu drag-and-drop z alternatywą klawiaturową.

### 31.3 Desktop

- sidebar;
- układy wielokolumnowe;
- stałe panele porównawcze;
- skróty klawiaturowe;
- hover jako wzbogacenie, nigdy wymóg;
- większy zakres danych zaawansowanych.

## 32. Język i microcopy

### 32.1 Ton

Komunikacja powinna być:

- przyjazna;
- spokojna;
- konkretna;
- pozbawiona manipulacyjnej presji;
- bardziej osobista w habitacie;
- bardziej techniczna w badaniach;
- precyzyjna w walce;
- delikatna przy śmierci i uwolnieniu.

### 32.2 Nazwy akcji

Używamy czasowników opisujących skutek:

- „Nakarm”;
- „Wybierz trening”;
- „Wyślij na wyprawę”;
- „Zapisz loadout”;
- „Ustaw drużynę obronną”;
- „Wskrześ partnera”;
- „Przenieś do biblioteki”.

Unikamy ogólnych etykiet:

- „OK”;
- „Dalej” bez kontekstu;
- „Potwierdź” jako jedynego tekstu przy nieodwracalnej decyzji.

### 32.3 Przyczyna i skutek

Po istotnej zmianie interfejs powinien wyjaśniać:

```text
Więź wzrosła, ponieważ odpowiedziałeś na prośbę partnera i wybrałeś jego ulubiony rodzaj aktywności.
```

Nie należy ujawniać tajnych algorytmów, lecz użytkownik musi rozumieć główny związek przyczynowy.

## 33. Ochrona przed przeciążeniem

### 33.1 Progressive disclosure

Początkujący widzi:

- semantyczny stan;
- rekomendowane akcje;
- podstawowe skutki;
- najważniejszy cel.

Zaawansowany może otworzyć:

- wartości liczbowe;
- trendy;
- dokładne efekty;
- reguły stackingu;
- historię;
- wersję rulesetu.

### 33.2 Jedna główna decyzja na ekran

Ekrany kreatorów powinny posiadać jedną wyraźną akcję główną. Dodatkowe działania są drugorzędne i nie konkurują wizualnie.

### 33.3 Ograniczenie czerwonych alertów

Czerwony styl jest zarezerwowany dla:

- realnego zagrożenia partnera;
- destrukcyjnej akcji;
- błędu uniemożliwiającego kontynuację;
- krytycznego statusu w walce.

Nie używamy go do zwykłych nowych wpisów lub promocji.

## 34. Bezpieczeństwo i zaufanie użytkownika

Interfejs musi jasno pokazywać:

- kiedy stan pochodzi z serwera;
- kiedy dane są nieaktualne;
- koszty przed akcją;
- cooldowny;
- blokady partnera;
- nieodwracalność;
- źródła nagród;
- zakres publicznych informacji PvP;
- działanie sezonowego resetu;
- elementy kosmetyczne i funkcjonalne.

Wszystkie zakupy i przyszłe funkcje płatne powinny być oddzielone od krytycznych momentów emocjonalnych, szczególnie śmierci i wskrzeszenia.

## 35. PWA, offline i instalacja

### 35.1 Instalacja

Propozycja instalacji pojawia się dopiero po co najmniej jednej wartościowej sesji, nie przy pierwszym otwarciu.

### 35.2 Offline

Offline dostępne mogą być:

- ostatnio zsynchronizowany habitat w trybie tylko do odczytu;
- Dziennik;
- archiwalne raporty;
- planowanie wersji roboczej loadoutu;
- aranżacja habitatu jako wersja robocza.

Połączenia wymagają:

- działania opieki;
- wysłanie wyprawy;
- walka;
- nagrody;
- ewolucja;
- wskrzeszenie;
- uwolnienie;
- zapis autorytatywnego loadoutu.

### 35.3 Konflikty

Jeśli lokalna wersja robocza zderza się ze zmianą serwerową, użytkownik otrzymuje porównanie i wybór, nie automatyczne nadpisanie.

## 36. Metryki UX

Należy mierzyć zachowanie bez sprowadzania jakości gry wyłącznie do czasu spędzonego w aplikacji.

Kluczowe metryki:

- czas do zrozumienia stanu partnera;
- czas do pierwszej wartościowej akcji;
- ukończenie onboardingu;
- odsetek użytkowników rozumiejących wpływ opieki na rozwój;
- liczba cofnięć z procesu wyprawy z powodu niejasnych wymagań;
- wykorzystanie raportów walk;
- odsetek użytkowników otwierających nowe wskazówki ewolucyjne;
- błędy przy edycji loadoutu;
- anulowane decyzje nieodwracalne;
- skuteczność powrotu po długiej przerwie;
- użycie trybu ograniczenia animacji;
- powodzenie zadań przy użyciu klawiatury i czytnika ekranu;
- satysfakcja z habitatu, partnera i przejrzystości walk.

Nie optymalizujemy celowo:

- liczby codziennych kliknięć;
- czasu przebywania bez celu;
- liczby powiadomień;
- częstotliwości otwierania sklepu;
- niepotrzebnego przechodzenia między ekranami.

## 37. Badania z użytkownikami

### 37.1 Etap koncepcyjny

Testy papierowe lub niskiej wierności dla:

- nawigacji;
- interpretacji Habitatu;
- wyboru jedzenia i treningu;
- drzewa ewolucji;
- przygotowania wyprawy;
- konfiguracji loadoutu.

### 37.2 Prototyp interaktywny

Scenariusze:

1. partner zaczyna być głodny — zrozum stan i wybierz posiłek;
2. znajdź, dlaczego dana ewolucja jest jeszcze niedostępna;
3. przygotuj drużynę na wyprawę wymagającą analizy i odporności na mróz;
4. zbuduj loadout kontrolera;
5. sprawdź, dlaczego przegrano walkę;
6. znajdź partnera gotowego do wydarzenia PvE;
7. zmień aktywnego partnera;
8. zrozum konsekwencje wskrzeszenia i uwolnienia.

### 37.3 Testy dostępności

Obowiązkowe scenariusze:

- pełna nawigacja klawiaturą;
- konfiguracja loadoutu bez drag-and-drop;
- odczyt statusów walki czytnikiem ekranu;
- drzewo ewolucji jako lista;
- mapa wypraw jako lista;
- skalowanie tekstu;
- redukcja ruchu;
- rozróżnienie stanów bez koloru.

## 38. Fazy projektowania i wdrażania UX

### Faza UX 0 — fundament

- mapa informacji;
- system nawigacji;
- tokeny projektowe;
- dostępność;
- komponenty stanów;
- wzorce realtime i offline;
- podstawowa analityka.

### Faza UX 1 — pierwszy partner

- onboarding;
- Habitat;
- stan partnera;
- opieka;
- jedzenie i trening;
- osobowość i więź;
- podstawowe wspomnienia.

### Faza UX 2 — rozwój

- szczegóły partnera;
- Dziennik;
- drzewo ewolucji;
- wskazówki i badania;
- kolekcja;
- archiwum partnerów.

### Faza UX 3 — aktywności

- biblioteka;
- wyprawy;
- raporty;
- habitat i aranżacja;
- projekty.

### Faza UX 4 — walka

- loadout;
- statusy;
- PvE;
- raport i powtórka;
- strategia automatyczna;
- dostępne tryby wyzwań.

### Faza UX 5 — PvP i długoterminowość

- drużyna obronna;
- matchmaking;
- ranking;
- sezon;
- wydarzenia;
- wskrzeszenie;
- dziedzictwo;
- emerytura i uwolnienie.

## 39. Minimalny zakres UX dla pierwszego grywalnego wydania

Pierwsza wersja powinna mieć dopracowane:

- onboarding;
- Habitat jako ekran główny;
- jeden aktywny partner;
- wybór jedzenia i treningu;
- stan opieki wyliczany z czasu;
- osobowość i więź w podstawowej formie;
- szczegóły partnera;
- proste wskazówki ewolucji;
- Dziennik gatunków;
- podstawową bibliotekę;
- jedną wyprawę wraz z raportem;
- prosty loadout;
- jedną walkę PvE wraz z raportem;
- komplet stanów błędów, ładowania i połączenia;
- dostępność klawiaturową;
- responsywność telefonu i desktopu.

Nie należy skalować zawartości przed potwierdzeniem, że użytkownicy rozumieją:

- stan partnera;
- kompromisy opieki;
- wpływ decyzji na rozwój;
- różnicę między partnerem aktywnym a biblioteką;
- sposób zbierania wiedzy o ewolucji;
- przygotowanie wyprawy;
- logikę loadoutu i raportu walki.

## 40. Kryteria sukcesu projektu UX

Projekt jest udany, gdy:

- aktywny partner, a nie menu lub waluta, jest pierwszym elementem przyciągającym uwagę;
- nowy użytkownik rozumie podstawową pętlę bez czytania długiej instrukcji;
- krótka sesja może zakończyć się po jednej lub dwóch znaczących decyzjach;
- użytkownik potrafi wyjaśnić, dlaczego partner zmienia osobowość lub kwalifikuje się do ewolucji;
- złożone statusy i techniki są czytelne w raporcie walki;
- przygotowanie wyprawy pokazuje kompetencje zespołu zamiast jednej mylącej liczby mocy;
- Dziennik zachęca do zdobywania informacji w grze, zamiast korzystania wyłącznie z zewnętrznych poradników;
- biblioteka zachowuje emocjonalną tożsamość partnerów;
- decyzje o wskrzeszeniu, emeryturze i uwolnieniu są świadome i zrozumiałe;
- aplikacja pozostaje użyteczna przy dodaniu kolejnych systemów bez rozbudowy głównej nawigacji;
- wszystkie podstawowe ścieżki są dostępne na telefonie, desktopie, klawiaturze i z ograniczeniem animacji.
