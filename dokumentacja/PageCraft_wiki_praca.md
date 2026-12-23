# PageCraft – wiki techniczne (wersja do pracy inżynierskiej)

**Jak działa aplikacja i jak ją przepisać: architektura, baza danych, backend, frontend, płatności, wdrożenie i plan przepisywania.**

*Stan kodu: gałąź praca, przycięta wersja z 22.12.2026 (na bazie tagu business-v1). Materiał do nauki, przechowywany tylko lokalnie.*

## Spis treści

- [0. Jak czytać ten dokument](#0-jak-czytać-ten-dokument)
  - [Konwencje](#konwencje)
  - [Zakres: co jest opisane, a co nie](#zakres-co-jest-opisane-a-co-nie)
  - [Ta wersja a wersja biznesowa](#ta-wersja-a-wersja-biznesowa)
  - [Mapa dokumentu](#mapa-dokumentu)
- [1. PageCraft w pigułce](#1-pagecraft-w-pigułce)
  - [Co robi aplikacja](#co-robi-aplikacja)
  - [Plany i limity](#plany-i-limity)
  - [Trzy części systemu](#trzy-części-systemu)
  - [Technologie](#technologie)
- [2. Architektura](#2-architektura)
  - [2.1 Elementy systemu](#21-elementy-systemu)
  - [2.2 Kto obsługuje który adres](#22-kto-obsługuje-który-adres)
  - [2.3 Trzy żądania krok po kroku](#23-trzy-żądania-krok-po-kroku)
  - [2.4 Podział odpowiedzialności](#24-podział-odpowiedzialności)
  - [2.5 Środowisko deweloperskie a produkcyjne](#25-środowisko-deweloperskie-a-produkcyjne)
- [3. Mapa repozytorium](#3-mapa-repozytorium)
  - [3.1 Katalog główny](#31-katalog-główny)
  - [3.2 Backend](#32-backend)
  - [3.3 Frontend](#33-frontend)
- [4. Uruchomienie i konfiguracja](#4-uruchomienie-i-konfiguracja)
  - [4.1 Zmienne środowiskowe backendu](#41-zmienne-środowiskowe-backendu)
  - [4.2 Zmienne środowiskowe frontendu](#42-zmienne-środowiskowe-frontendu)
  - [4.3 Skrypty npm](#43-skrypty-npm)
  - [4.4 Uruchomienie lokalne krok po kroku](#44-uruchomienie-lokalne-krok-po-kroku)
  - [4.5 Plik `backend/test.http`](#45-plik-backendtesthttp)
  - [4.6 Pliki ignorowane przez git i Dockera](#46-pliki-ignorowane-przez-git-i-dockera)
- [5. Baza danych](#5-baza-danych)
  - [5.1 Model danych w jednym rysunku](#51-model-danych-w-jednym-rysunku)
  - [5.2 Prisma: jak to działa](#52-prisma-jak-to-działa)
  - [5.3 Tabele kolumna po kolumnie](#53-tabele-kolumna-po-kolumnie)
  - [5.4 Relacje i usuwanie](#54-relacje-i-usuwanie)
  - [5.5 Indeksy](#55-indeksy)
  - [5.6 Dane startowe: `backend/prisma/seed.sql`](#56-dane-startowe-backendprismaseedsql)
  - [5.7 Jak wygląda treść strony (`pages.content`)](#57-jak-wygląda-treść-strony-pagescontent)
- [6. Backend: fundamenty](#6-backend-fundamenty)
  - [6.1 `backend/index.js`: start serwera](#61-backendindexjs-start-serwera)
  - [6.2 `backend/src/app.js`: składanie aplikacji](#62-backendsrcappjs-składanie-aplikacji)
  - [6.3 `backend/src/db.js`: połączenie z bazą](#63-backendsrcdbjs-połączenie-z-bazą)
  - [6.4 `backend/src/middleware/session.js`: sesje](#64-backendsrcmiddlewaresessionjs-sesje)
  - [6.5 `backend/src/middleware/requireAuth.js`](#65-backendsrcmiddlewarerequireauthjs)
  - [6.6 `backend/src/middleware/errors.js`](#66-backendsrcmiddlewareerrorsjs)
  - [6.7 `backend/src/middleware/limiters.js`: limity żądań](#67-backendsrcmiddlewarelimitersjs-limity-żądań)
  - [6.8 `backend/src/utils/ids.js`](#68-backendsrcutilsidsjs)
  - [6.9 `backend/src/utils/users.js`: hasła, e-maile, sesje](#69-backendsrcutilsusersjs-hasła-e-maile-sesje)
  - [6.10 `backend/src/utils/slugs.js`: adresy stron](#610-backendsrcutilsslugsjs-adresy-stron)
  - [6.11 `backend/src/utils/plans.js`: jaki plan ma użytkownik](#611-backendsrcutilsplansjs-jaki-plan-ma-użytkownik)
  - [6.12 `backend/src/utils/limits.js`: egzekwowanie limitów](#612-backendsrcutilslimitsjs-egzekwowanie-limitów)
- [7. Backend: trasy API](#7-backend-trasy-api)
  - [7.1 Wspólny wzorzec trasy](#71-wspólny-wzorzec-trasy)
  - [7.2 `routes/auth.js`: `/api/auth`](#72-routesauthjs-apiauth)
  - [7.3 `routes/account.js`: `/api/account`](#73-routesaccountjs-apiaccount)
  - [7.4 `routes/pages.js`: `/api/pages`](#74-routespagesjs-apipages)
  - [7.5 `routes/slugs.js`: `GET /api/slugs/check`](#75-routesslugsjs-get-apislugscheck)
  - [7.6 `routes/templates.js` i `routes/plans.js`](#76-routestemplatesjs-i-routesplansjs)
  - [7.7 `routes/uploads.js`: `POST /api/uploads/presign`](#77-routesuploadsjs-post-apiuploadspresign)
  - [7.8 `backend/src/storage.js`: pliki w Cloudflare R2](#78-backendsrcstoragejs-pliki-w-cloudflare-r2)
  - [7.9 `routes/site.js`: serwowanie opublikowanych stron](#79-routessitejs-serwowanie-opublikowanych-stron)
  - [7.10 `backend/src/render.js`: wywołanie paczki SSR](#710-backendsrcrenderjs-wywołanie-paczki-ssr)
- [8. Backend: płatności i zadania okresowe](#8-backend-płatności-i-zadania-okresowe)
  - [8.1 Podstawowe pojęcia Stripe](#81-podstawowe-pojęcia-stripe)
  - [8.2 `backend/src/stripe.js` i `backend/src/billing.js`](#82-backendsrcstripejs-i-backendsrcbillingjs)
  - [8.3 `routes/billing.js`: `/api/billing`](#83-routesbillingjs-apibilling)
  - [8.4 `routes/webhook.js`: powiadomienia od Stripe](#84-routeswebhookjs-powiadomienia-od-stripe)
  - [8.5 `backend/src/jobs.js`: zadania co godzinę](#85-backendsrcjobsjs-zadania-co-godzinę)
  - [8.6 Spis wszystkich endpointów](#86-spis-wszystkich-endpointów)
- [9. Frontend: fundamenty](#9-frontend-fundamenty)
  - [React w pigułce: pojęcia używane w kodzie](#react-w-pigułce-pojęcia-używane-w-kodzie)
  - [9.1 `vite.config.js` i `eslint.config.js`](#91-viteconfigjs-i-eslintconfigjs)
  - [9.2 `index.html`](#92-indexhtml)
  - [9.3 `src/main.jsx`: punkt startowy](#93-srcmainjsx-punkt-startowy)
  - [9.4 `src/App.jsx`: trasy aplikacji](#94-srcappjsx-trasy-aplikacji)
  - [9.5 Logowanie po stronie frontendu](#95-logowanie-po-stronie-frontendu)
  - [9.6 Komunikacja z API](#96-komunikacja-z-api)
  - [9.7 `src/assets/components/AppLayout.jsx`: nawigacja i stopka](#97-srcassetscomponentsapplayoutjsx-nawigacja-i-stopka)
  - [9.8 `src/assets/shared/fonts.js`: czcionki szablonów](#98-srcassetssharedfontsjs-czcionki-szablonów)
  - [9.9 Dwujęzyczność: `src/lang/`](#99-dwujęzyczność-srclang)
  - [9.10 Jak zorganizowane są style](#910-jak-zorganizowane-są-style)
- [10. Szablony stron](#10-szablony-stron)
  - [10.1 Z czego składa się szablon](#101-z-czego-składa-się-szablon)
  - [10.2 Anatomia `definition.js`](#102-anatomia-definitionjs)
  - [10.3 `src/pages/templates/registry.js`: rejestr szablonów](#103-srcpagestemplatesregistryjs-rejestr-szablonów)
  - [10.4 `src/pages/templates/themeOptions.js`: wspólne ustawienia wyglądu](#104-srcpagestemplatesthemeoptionsjs-wspólne-ustawienia-wyglądu)
  - [10.5 `themeOptions.css`: animacje i efekty bez JavaScriptu](#105-themeoptionscss-animacje-i-efekty-bez-javascriptu)
  - [10.6 `seo.js`, `maps.js`, `assets.js`](#106-seojs-mapsjs-assetsjs)
  - [10.7 Pięć szablonów](#107-pięć-szablonów)
  - [10.8 Jak dodać nowy szablon](#108-jak-dodać-nowy-szablon)
- [11. Edytor](#11-edytor)
  - [11.1 Jak działa edytor: przegląd](#111-jak-działa-edytor-przegląd)
  - [11.2 `EditorPage.jsx`: przygotowanie strony](#112-editorpagejsx-przygotowanie-strony)
  - [11.3 `contentState.js`: operacje na treści](#113-contentstatejs-operacje-na-treści)
  - [11.4 `Editor.jsx`: główny komponent](#114-editorjsx-główny-komponent)
  - [11.5 `useAutosave.js`: automatyczny zapis](#115-useautosavejs-automatyczny-zapis)
  - [11.6 `editorContext.js`: `ensurePageId` dla pól zdjęć](#116-editorcontextjs-ensurepageid-dla-pól-zdjęć)
  - [11.7 `PageEdit.jsx`: formularz z definicji](#117-pageeditjsx-formularz-z-definicji)
  - [11.8 Pola formularza (`fields/`)](#118-pola-formularza-fields)
  - [11.9 `ImageField.jsx`: wgrywanie zdjęć](#119-imagefieldjsx-wgrywanie-zdjęć)
  - [11.10 `PreviewFrame.jsx`: podgląd w ramce](#1110-previewframejsx-podgląd-w-ramce)
  - [11.11 `PublishModal.jsx`: okno publikacji](#1111-publishmodaljsx-okno-publikacji)
  - [11.12 `editor.css`: układ](#1112-editorcss-układ)
- [12. Strona główna, logowanie, galeria i panel konta](#12-strona-główna-logowanie-galeria-i-panel-konta)
  - [12.1 `src/pages/home/Home.jsx`: strona główna (`/`)](#121-srcpageshomehomejsx-strona-główna-)
  - [12.2 `src/pages/auth/AuthPage.jsx`: logowanie i rejestracja](#122-srcpagesauthauthpagejsx-logowanie-i-rejestracja)
  - [12.3 `TemplateGallery.jsx`: galeria (`/templates`)](#123-templategalleryjsx-galeria-templates)
  - [12.4 `Account.jsx`: panel konta (`/account`)](#124-accountjsx-panel-konta-account)
  - [12.5 `PagesTab.jsx`: zakładka Moje strony](#125-pagestabjsx-zakładka-moje-strony)
  - [12.6 `PlanTab.jsx`: zakładka Plan i płatności](#126-plantabjsx-zakładka-plan-i-płatności)
  - [12.7 `SettingsTab.jsx`: zakładka Ustawienia](#127-settingstabjsx-zakładka-ustawienia)
  - [12.8 `format.js`: formatowanie dat, cen i nazw planów](#128-formatjs-formatowanie-dat-cen-i-nazw-planów)
- [13. Procesy od początku do końca](#13-procesy-od-początku-do-końca)
  - [13.1 Publikacja strony i SSR](#131-publikacja-strony-i-ssr)
  - [13.2 Płatności od początku do końca](#132-płatności-od-początku-do-końca)
  - [13.3 Limity planów i okres karencji](#133-limity-planów-i-okres-karencji)
  - [13.4 Zdjęcia i pliki w R2](#134-zdjęcia-i-pliki-w-r2)
  - [13.5 Pozostałe scenariusze](#135-pozostałe-scenariusze)
- [14. Wdrożenie (produkcja)](#14-wdrożenie-produkcja)
  - [14.1 Infrastruktura](#141-infrastruktura)
  - [14.2 `Dockerfile`: trzy etapy budowania](#142-dockerfile-trzy-etapy-budowania)
  - [14.3 `docker-compose.yml`: trzy kontenery](#143-docker-composeyml-trzy-kontenery)
  - [14.4 `nginx/default.conf`](#144-nginxdefaultconf)
  - [14.5 Certyfikat HTTPS (Let's Encrypt)](#145-certyfikat-https-lets-encrypt)
  - [14.6 Kopie zapasowe bazy](#146-kopie-zapasowe-bazy)
  - [14.7 Wdrożenie nowej wersji](#147-wdrożenie-nowej-wersji)
- [15. Bezpieczeństwo](#15-bezpieczeństwo)
- [16. Decyzje projektowe: dlaczego tak, a nie inaczej](#16-decyzje-projektowe-dlaczego-tak-a-nie-inaczej)
- [17. Ograniczenia i kierunki rozwoju](#17-ograniczenia-i-kierunki-rozwoju)
  - [Funkcjonalne](#funkcjonalne)
  - [Techniczne](#techniczne)
  - [Pomysły na rozwój](#pomysły-na-rozwój)
- [18. Pytania kontrolne](#18-pytania-kontrolne)
  - [Architektura](#architektura)
  - [Baza danych](#baza-danych)
  - [Backend i bezpieczeństwo](#backend-i-bezpieczeństwo)
  - [Frontend i edytor](#frontend-i-edytor)
  - [Publikacja i płatności](#publikacja-i-płatności)
  - [Wdrożenie](#wdrożenie)
- [19. Słownik pojęć](#19-słownik-pojęć)
- [20. Plan przepisywania](#20-plan-przepisywania)
  - [20.1 Zasady](#201-zasady)
  - [20.2 Gdzie przepisywać: nowe repozytorium od początku](#202-gdzie-przepisywać-nowe-repozytorium-od-początku)
  - [20.3 Grupy plików](#203-grupy-plików)
  - [20.4 Możliwe uproszczenia (do rozważenia)](#204-możliwe-uproszczenia-do-rozważenia)
  - [20.5 Jak sprawdzić, że wszystko działa](#205-jak-sprawdzić-że-wszystko-działa)
  - [20.6 Checklista](#206-checklista)
- [Dodatek: gdzie opisany jest który plik](#dodatek-gdzie-opisany-jest-który-plik)

# 0. Jak czytać ten dokument

Ten dokument opisuje aplikację PageCraft od strony technicznej: co robi każdy plik i każda funkcja oraz dlaczego zrobiono to właśnie tak. Jest napisany dla osoby, która zna podstawy aplikacji webowych (HTML, JavaScript, HTTP, czym jest frontend i backend), ale nie musi znać użytych bibliotek. Po lekturze powinieneś umieć:

- narysować architekturę systemu i wyjaśnić, którędy płynie każde żądanie,
- otworzyć dowolny plik projektu i powiedzieć, po co istnieje i co się w nim dzieje,
- prześledzić od początku do końca najważniejsze procesy: rejestrację, edycję strony, publikację, płatność i obniżenie planu,
- odpowiedzieć na pytania „dlaczego tak, a nie inaczej” o każdą ważniejszą decyzję.

**Stan kodu:** gałąź `praca`, czyli przycięta wersja do pracy inżynierskiej z 22.12.2026. Powstała z wersji biznesowej (tag `business-v1`, commit `1039d66`) przez usunięcie rzeczy spoza tematu pracy i uproszczenie interfejsu. Różnice opisuje podrozdział „Ta wersja a wersja biznesowa” niżej. Jeśli później coś zmienisz w kodzie, odpowiedni fragment tego dokumentu może się zdezaktualizować.

Dokument ma dwa zadania: wytłumaczyć, jak działa każdy plik, i być ściągą przy ręcznym przepisywaniu kodu. Rozdział 20 to plan przepisywania z checklistą plików.

## Konwencje

- **Ścieżki plików.** Pliki backendu zawsze zaczynają się od `backend/`, np. `backend/src/routes/pages.js`. W rozdziałach o frontendzie skrót `src/` oznacza katalog `frontend/frontend/src/`, np. `src/pages/editor/Editor.jsx`. Pliki z katalogu głównego repozytorium (Dockerfile, docker-compose.yml, nginx) podaję bez przedrostka.
- **Fragmenty kodu** są przepisane dosłownie z repozytorium. Gdy coś pominąłem dla zwięzłości, oznaczam to `// ...`. W repozytorium nie ma komentarzy w kodzie, więc wszystkie wyjaśnienia są w tekście pod fragmentem.
- **Ramki** wyróżniają dwa rodzaje uwag:

> **Dlaczego tak?** Uzasadnienie decyzji projektowej i odrzucone alternatywy.

> **Na obronie.** Pytanie, które może paść, i krótka podpowiedź odpowiedzi.

- **Nazwy własne bibliotek i obiektów** (np. `useState`, `prisma.pages.findMany`, Checkout Session) zostawiam w oryginale, bo tak zobaczysz je w kodzie i dokumentacji bibliotek.

## Zakres: co jest opisane, a co nie

Opisana jest cała aplikacja w wersji `praca`: backend, baza danych, szablony, edytor, strona główna, logowanie, galeria, panel konta, płatności, publikacja stron, tłumaczenia i wdrożenie na serwer. Rzeczy, które zostały tylko w wersji biznesowej (rozbudowany landing, przełącznik motywu, e-maile, dokupowanie stron), są wymienione w tabeli niżej i nie są dalej opisywane.

## Ta wersja a wersja biznesowa

| Obszar | Wersja biznesowa (`business-v1`) | Wersja `praca` |
|---|---|---|
| Strona główna | Rozbudowany landing z animacjami (katalog `src/pages/landing/`, 67 plików) | Jeden komponent `Home.jsx` w stylu z pierwszej wersji projektu (lipiec 2026), dane z API |
| Logowanie | Okno modalne na landingu | Osobne podstrony `/login` i `/register` (jeden komponent `AuthPage.jsx`) |
| Wygląd | Motyw jasny i ciemny z przełącznikiem, ekrany ładowania (skeleton) | Część publiczna ciemna z gradientami, edytor jasny, bez przełącznika i bez skeletonów |
| Tłumaczenia | Biblioteka i18next, pliki JSON | Własny moduł `src/lang/` z funkcją `t()` i jednym plikiem tekstów |
| Galeria | Podgląd szablonu w oknie (portal) | Same zdjęcia szablonów i przycisk wyboru |
| Plany | Plan + dokupowanie stron (7 zł/szt.) | Tylko plany Free, Basic, Pro |
| E-maile | Resend: powiadomienia o zmianach limitów | Brak (informacja tylko w panelu konta) |
| Limity żądań | 9 limiterów | 3 limitery: logowanie, rejestracja, wgrywanie zdjęć |
| CORS | Włączony dla `localhost:5173` | Usunięty (Vite i tak przekazuje `/api` przez proxy) |
| Szablony | Etykiety pól tłumaczone przez i18next | Etykiety po polsku wpisane w `definition.js` |

## Mapa dokumentu

| Rozdział | Co zawiera |
|---|---|
| 1. PageCraft w pigułce | Co robi aplikacja, plany, technologie |
| 2. Architektura | Z jakich części składa się system i jak płyną żądania |
| 3. Mapa repozytorium | Drzewo katalogów z opisem każdego pliku |
| 4. Uruchomienie i konfiguracja | Zmienne środowiskowe, skrypty, uruchomienie lokalne |
| 5. Baza danych | Model danych, każda tabela i kolumna |
| 6. Backend: fundamenty | Serwer, middleware, funkcje pomocnicze |
| 7. Backend: trasy API | Każdy endpoint po kolei |
| 8. Backend: płatności i zadania okresowe | Stripe, zadania co godzinę, spis wszystkich endpointów |
| 9. Frontend: fundamenty | Routing, logowanie, API, tłumaczenia, układ podstron, style |
| 10. Szablony stron | Jak zbudowany jest szablon i jak dodać nowy |
| 11. Edytor | Formularz, podgląd na żywo, autozapis, publikacja |
| 12. Strona główna, logowanie, galeria i panel konta | Część publiczna aplikacji i zarządzanie kontem |
| 13. Procesy od początku do końca | Publikacja i SSR, płatności, limity, pliki, inne scenariusze |
| 14. Wdrożenie | Docker, nginx, certyfikaty, kopie zapasowe |
| 15. Bezpieczeństwo | Zagrożenia i zabezpieczenia |
| 16. Decyzje projektowe | Dlaczego tak, a nie inaczej |
| 17. Ograniczenia i rozwój | Uczciwa lista słabych miejsc i pomysłów |
| 18. Pytania kontrolne | Sprawdź się przed obroną |
| 19. Słownik pojęć | Krótkie definicje terminów |
| 20. Plan przepisywania | Kolejność, zasady i checklista wszystkich plików |
| Dodatek | Tabela „plik → rozdział, w którym jest opisany” |

Rozdziały 2–5 warto przeczytać po kolei. Dalsze można czytać w dowolnej kolejności, bo odsyłają do siebie nawzajem.

# 1. PageCraft w pigułce

## Co robi aplikacja

PageCraft to aplikacja SaaS (oprogramowanie w modelu abonamentowym, dostępne przez przeglądarkę) do tworzenia jednostronicowych stron internetowych. Jest skierowana do małych firm i osób prywatnych: restauracji, salonów usługowych, freelancerów, organizatorów wydarzeń, osób szukających pracy.

Użytkownik przechodzi przez pięć kroków:

1. **Zakłada konto** (imię, nazwisko, e-mail, hasło) i jest od razu zalogowany.
2. **Wybiera szablon** w galerii (`/templates`). Szablonów jest pięć: Portfolio Minimal, Lokalna firma, Bistro, Zaproszenie i CV. Galeria pokazuje zdjęcie każdego z nich.
3. **Edytuje stronę** w edytorze (`/editor/...`). Po lewej stronie jest formularz z polami (teksty, kolory, czcionki, zdjęcia, listy), po prawej podgląd, który zmienia się przy każdym naciśnięciu klawisza. Zmiany zapisują się automatycznie.
4. **Publikuje stronę** pod wybranym adresem, np. `pg-craft.com/bistro-pod-lipa`. Opublikowana strona to zwykły, szybki plik HTML, bez JavaScriptu.
5. **Wybiera plan płatny**, bo publikacja wymaga planu Basic lub Pro. Płatność obsługuje Stripe.

W panelu konta (`/account`) użytkownik widzi swoje strony, zmienia plan, zmienia dane, e-mail i hasło oraz może usunąć konto.

## Plany i limity

| Plan | Cena | Ile stron można opublikować | Szkice |
|---|---|---|---|
| Free | 0 zł | 0 (tylko szkice) | do 5 |
| Basic | 9 zł / mies. | 1 | do 5 |
| Pro | 29 zł / mies. | 3 | do 5 |

- **Szkic** to strona nieopublikowana. Na każdym planie można mieć najwyżej 5 szkiców.
- **Podwyższenie planu** działa od razu (Stripe dolicza różnicę za resztę okresu). **Obniżenie** wchodzi od następnego okresu rozliczeniowego.
- Gdy po zmianie planu użytkownik ma za dużo opublikowanych stron, **strony opublikowane najpóźniej wracają do szkiców**, a zostają te opublikowane najwcześniej. Szkice ponad limit dostają datę usunięcia za 14 dni, a panel konta pokazuje ostrzeżenie z tą datą. Ten mechanizm opisuje rozdział [13.3](#133-limity-planów-i-okres-karencji).

Ceny i limity planów są zapisane w bazie danych (tabela `plans`), a limit szkiców w kodzie backendu (`backend/src/utils/plans.js`).

## Trzy części systemu

Najważniejsza rzecz do zapamiętania: PageCraft to tak naprawdę **trzy różne rodzaje treści** obsługiwane przez jeden serwer.

1. **Aplikacja** (strona główna, logowanie, galeria, edytor, panel konta) to SPA (Single Page Application) w React. Przeglądarka pobiera jeden plik HTML i paczkę JavaScriptu, a potem sama przełącza widoki bez przeładowania strony.
2. **API** to backend w Express pod adresami `/api/...`. Aplikacja wysyła do niego żądania (logowanie, zapis strony, płatności) i dostaje odpowiedzi w JSON.
3. **Opublikowane strony** użytkowników pod adresami `/{adres-strony}`. To gotowe pliki HTML wygenerowane w chwili publikacji i zapisane w bazie. Serwer tylko je odczytuje i wysyła.

## Technologie

| Warstwa | Technologia (wersja) | Rola w projekcie | Dlaczego |
|---|---|---|---|
| Frontend | React 19 | Budowa interfejsu z komponentów | Najpopularniejsza biblioteka UI. Ten sam kod komponentu szablonu służy do podglądu w edytorze i do generowania HTML przy publikacji |
| Frontend | Vite 8 | Serwer deweloperski i budowanie paczek | Bardzo szybki, prosta konfiguracja, wbudowany tryb SSR |
| Frontend | React Router 7 | Przełączanie widoków po adresie URL | Standard w aplikacjach React |
| Frontend | axios 1 | Wysyłanie żądań HTTP do API | Wygodniejszy od `fetch`: wspólna konfiguracja, postęp wysyłania pliku |
| Frontend | lucide-react 1 | Ikony w edytorze i cenniku | Ikony jako komponenty React, dołączane tylko te użyte |
| Frontend | własny moduł `src/lang/` | Dwujęzyczność (PL/EN) | 36 linii kodu zamiast zewnętrznej biblioteki; wystarcza do prostych tekstów interfejsu (rozdz. [9.9](#99-dwujęzyczność-srclang)) |
| Backend | Node.js 22 + Express 5 | Serwer HTTP i API | Ten sam język co frontend, prosty i lekki framework |
| Backend | Prisma 7 | Dostęp do bazy (ORM) | Schemat bazy w jednym pliku, zapytania z podpowiedziami w edytorze |
| Baza | PostgreSQL 18 | Przechowywanie danych | Relacyjna, transakcje, typ JSON do treści stron, indeksy częściowe |
| Backend | express-session + connect-pg-simple | Sesje logowania zapisane w bazie | Prostsze i bezpieczniejsze od tokenów JWT w tym zastosowaniu (rozdz. [16](#16-decyzje-projektowe-dlaczego-tak-a-nie-inaczej)) |
| Backend | bcrypt 6 | Haszowanie haseł | Standard do przechowywania haseł |
| Backend | express-rate-limit 8 | Ograniczanie liczby prób | Ochrona przed zgadywaniem haseł i nadużyciami |
| Usługa | Stripe | Płatności i subskrypcje | Obsługuje karty, BLIK, faktury, 3-D Secure, panel klienta |
| Usługa | Cloudflare R2 | Przechowywanie zdjęć | Tani magazyn plików zgodny z API S3, bez opłat za transfer |
| Serwer | Docker + Docker Compose | Uruchamianie aplikacji w kontenerach | Te same warunki lokalnie i na serwerze, jedno polecenie do wdrożenia |
| Serwer | nginx | Serwer WWW przed aplikacją | Szybko serwuje pliki statyczne, obsługuje HTTPS, przekazuje resztę do Express |
| Serwer | Let's Encrypt | Certyfikat HTTPS | Darmowy i automatycznie odnawiany |

**Skala kodu:** backend to około 1,6 tys. linii, frontend to około 3,9 tys. linii JavaScript/JSX, 0,5 tys. linii tekstów do tłumaczeń i 4,1 tys. linii CSS (z czego 1,3 tys. to `editor.css`, a 1,7 tys. style pięciu szablonów).

# 2. Architektura

## 2.1 Elementy systemu

Na serwerze działają trzy kontenery Dockera: **web** (nginx), **app** (Node.js z Express) i **db** (PostgreSQL). Poza serwerem są dwie usługi zewnętrzne: Stripe (płatności) i Cloudflare R2 (zdjęcia).

```text
                         ┌──────────────── serwer VPS (OVH, Ubuntu) ──────────────────┐
                         │                                                            │
  Przeglądarka ──HTTPS──►│  web: nginx ──► pliki aplikacji (index.html, /assets/...)  │
  użytkownika            │     │                                                      │
  lub gościa             │     │ /api/... i adresy opublikowanych stron               │
                         │     ▼                                                      │
                         │  app: Express ──────────► db: PostgreSQL                   │
                         │     │   │                 (użytkownicy, strony, plany,     │
                         │     │   │                  subskrypcje, sesje)             │
                         └─────┼───┼──────────────────────────────────────────────────┘
                               │   │
                 ┌─────────────┘   └──────────────┐
                 ▼                                ▼
            Stripe API                      Cloudflare R2
         (subskrypcje,                    (podpisane adresy,
          webhooki)                        usuwanie plików)
```

Przeglądarka rozmawia też bezpośrednio z usługami zewnętrznymi, z pominięciem naszego serwera:

- **Stripe:** przy zakupie planu użytkownik jest przekierowany na stronę płatności Stripe (Checkout), a przy zarządzaniu subskrypcją na panel klienta Stripe (Billing Portal). Po zakończeniu Stripe odsyła go z powrotem do `/account?tab=plan`.
- **R2:** zdjęcie wgrywane w edytorze trafia **prosto z przeglądarki do R2** pod jednorazowy, podpisany adres, który wcześniej wydał nasz backend. Plik nie przechodzi przez nasz serwer. Odwiedzający opublikowaną stronę pobierają zdjęcia z publicznego adresu R2.
- **Google Fonts:** aplikacja i opublikowane strony pobierają czcionki z serwerów Google.

## 2.2 Kto obsługuje który adres

Wszystkie żądania trafiają najpierw do nginx, który na podstawie adresu decyduje, co z nimi zrobić. Szczegóły konfiguracji są w rozdziale [14.4](#144-nginxdefaultconf).

| Adres | Co się dzieje | Dlaczego |
|---|---|---|
| `http://...` (dowolny) | Przekierowanie 301 na `https://` (wyjątek: `/.well-known/acme-challenge/` dla certyfikatu) | Cały ruch ma być szyfrowany |
| `https://www.pg-craft.com/...` | Przekierowanie 301 na `https://pg-craft.com/...` | Jeden kanoniczny adres strony |
| `/`, `/login`, `/register`, `/templates`, `/account`, `/editor/...` | nginx zwraca `index.html` aplikacji React | To trasy SPA. React Router sam wyświetli właściwy widok |
| `/assets/...` | nginx zwraca plik JS/CSS z nagłówkiem „cache na rok” | Vite dokleja do nazw plików skrót zawartości, więc nowa wersja ma nową nazwę |
| `/api/...` | nginx przekazuje żądanie do Express (proxy) | Backend |
| `/thumbnails/...`, `/home/...`, `/logo.svg`, `/favicon.svg` | nginx zwraca plik statyczny z katalogu `public` | Miniatury szablonów, zrzuty ekranu na stronie głównej, logo, ikona |
| każdy inny adres, np. `/bistro-pod-lipa` | Plik nie istnieje, więc nginx przekazuje żądanie do Express. Express szuka opublikowanej strony o takim adresie i zwraca jej HTML albo stronę 404 | Opublikowane strony użytkowników |

> **Dlaczego tak?** Opublikowane strony mają adresy w katalogu głównym (`pg-craft.com/nazwa`), bo są krótkie i łatwe do zapamiętania. Ceną jest to, że adresy aplikacji (`templates`, `account`, `editor` itd.) trzeba zarezerwować, żeby nikt nie zajął ich jako adresu swojej strony. Lista zarezerwowanych adresów jest w `backend/src/utils/slugs.js` (rozdz. [6.10](#610-backendsrcutilsslugsjs-adresy-stron)).

## 2.3 Trzy żądania krok po kroku

### Pierwsze wejście na `/account`

1. Przeglądarka wysyła `GET https://pg-craft.com/account`. nginx rozpoznaje trasę SPA i zwraca `index.html`.
2. Przeglądarka pobiera z `/assets/` paczkę JavaScript i plik CSS wskazane w `index.html`.
3. React startuje (`src/main.jsx`) i renderuje `App`. Moduł tłumaczeń (`src/lang/lang.js`) przy pierwszym imporcie odczytuje zapamiętany język z `localStorage`. `AuthProvider` wysyła `GET /api/auth/me`, żeby sprawdzić, czy użytkownik jest zalogowany.
4. React Router dopasowuje `/account`. Nawigacja i stopka pojawiają się od razu, ale sama trasa jest chroniona (`ProtectedRoute`): dopóki odpowiedź z `/auth/me` nie przyjdzie, w miejscu panelu nic nie jest wyświetlane. Jeśli użytkownik nie jest zalogowany, następuje przekierowanie na `/login?next=%2Faccount`.
5. Zalogowany użytkownik przez chwilę widzi napis „Ładowanie…”, a komponent `Account` pobiera dane z `GET /api/account` i wyświetla panel.

### Autozapis w edytorze

1. Użytkownik wpisuje tekst. Po sekundzie bez zmian hook `useAutosave` wysyła `PATCH /api/pages/12` z treścią strony w JSON.
2. nginx przekazuje żądanie do Express. Ciasteczko `connect.sid` jest dołączone automatycznie, bo żądanie idzie do tej samej domeny.
3. W Express żądanie przechodzi przez kolejne middleware (rozdz. [6.2](#62-backendsrcappjs-składanie-aplikacji)): parsowanie JSON, wczytanie sesji z tabeli `session` na podstawie ciasteczka, router `/api/pages`, `requireAuth` (czy w sesji jest `userId`).
4. Trasa `PATCH /:id` sprawdza poprawność danych i wykonuje `prisma.pages.update` z warunkiem `id = 12 AND user_id = <zalogowany>`. Cudzej strony nie da się zmienić, bo warunek nie znajdzie rekordu.
5. Express odpowiada JSON-em, a edytor zmienia status na „Zapisano”.

### Gość otwiera opublikowaną stronę

1. Przeglądarka wysyła `GET https://pg-craft.com/bistro-pod-lipa`.
2. nginx nie znajduje takiego pliku, więc przekazuje żądanie do Express.
3. W Express żądanie nie pasuje do żadnej trasy `/api/...`, więc trafia do routera stron publicznych (`backend/src/routes/site.js`).
4. Router sprawdza format adresu, czyta z bazy kolumnę `published_html` strony o tym adresie i statusie „opublikowana” i wysyła gotowy HTML z nagłówkami bezpieczeństwa i krótkim cache.
5. Przeglądarka gościa wyświetla stronę. Nie ma na niej JavaScriptu, a style są wbudowane w HTML, więc wczytuje się bardzo szybko.

## 2.4 Podział odpowiedzialności

Warto rozumieć, **co wie frontend, a co backend**, bo to klucz do całej architektury.

**Frontend wie wszystko o szablonach.** Definicja szablonu (jakie ma pola, jakie wartości domyślne, jakie motywy) i komponent React, który go rysuje, są tylko w kodzie frontendu (`src/pages/templates/`). Ten sam komponent jest używany w dwóch miejscach:

1. w podglądzie w edytorze,
2. przy publikacji, gdzie backend generuje z niego statyczny HTML.

Galeria szablonów go nie używa: pokazuje gotowe zdjęcia z `public/thumbnails/`.

**Backend nie zna struktury szablonów.** Treść strony przechowuje jako jeden obiekt JSON (kolumna `pages.content`) i sprawdza tylko, czy to obiekt i czy nie przekracza 100 KB. Backend odpowiada za wszystko, co wymaga zaufania:

- kto jest zalogowany i do kogo należy strona,
- limity planów i szkiców,
- unikalność i poprawność adresów stron,
- płatności i stan subskrypcji,
- publikację i serwowanie opublikowanych stron.

Jak backend rysuje szablon, skoro go nie zna? Przy budowaniu aplikacji Vite kompiluje kod szablonów do osobnego pliku `backend/ssr/renderPage.cjs` (tzw. paczka SSR). Backend wczytuje ten plik i wywołuje z niego funkcję `renderPage`. Szczegóły są w rozdziale [13.1](#131-publikacja-strony-i-ssr).

> **Dlaczego tak?** Wygląd szablonu jest zdefiniowany w jednym miejscu (komponent React). Gdyby backend miał własny generator HTML, każdą zmianę szablonu trzeba by robić dwa razy, a podgląd w edytorze mógłby różnić się od opublikowanej strony.

## 2.5 Środowisko deweloperskie a produkcyjne

| | Lokalnie (programowanie) | Produkcja (pg-craft.com) |
|---|---|---|
| Aplikacja React | Serwer Vite na `localhost:5173` z gorącym przeładowaniem (zmiana w kodzie od razu widoczna) | Zbudowane pliki w `dist/`, serwowane przez nginx |
| API | Express na `localhost:3000`. Vite przekazuje do niego żądania `/api` (proxy w `vite.config.js`) | Express w kontenerze `app`. nginx przekazuje do niego `/api` |
| Opublikowane strony | Otwierane bezpośrednio z Express: `localhost:3000/adres` (zmienna `VITE_SITE_URL`) | `pg-craft.com/adres` przez nginx |
| Paczka SSR | Trzeba ją zbudować ręcznie: `npm run build:ssr` we frontendzie. Bez niej publikacja zwraca błąd | Budowana automatycznie w Dockerfile |
| Baza | Lokalny PostgreSQL | Kontener `db` z danymi w wolumenie `pgdata` |
| `NODE_ENV` | nieustawione | `production`: ciasteczko sesji tylko przez HTTPS, zaufanie do nagłówków nginx |

W obu przypadkach przeglądarka widzi aplikację i API pod tym samym adresem (lokalnie dzięki proxy Vite, na produkcji dzięki nginx). Dzięki temu ciasteczko sesji działa bez dodatkowej konfiguracji CORS.

# 3. Mapa repozytorium

Repozytorium `j-bednarek/PageCraft` ma dwa główne katalogi: `backend/` (serwer) i `frontend/frontend/` (aplikacja React). Podwójny katalog `frontend/frontend` to pozostałość po wygenerowaniu projektu Vite w podkatalogu i nie ma znaczenia technicznego.

## 3.1 Katalog główny

```text
PageCraft/
├── Dockerfile            przepis na obrazy Dockera (frontend → app → web), rozdz. 14.2
├── docker-compose.yml    trzy kontenery: db, app, web, rozdz. 14.3
├── .dockerignore         czego nie kopiować do obrazu (node_modules, dist, .env, .git)
├── .gitignore            czego nie wrzucać do gita (node_modules, .env, certyfikaty, buildy)
├── nginx/
│   └── default.conf      konfiguracja serwera WWW, rozdz. 14.4
├── README.md             krótka instrukcja uruchomienia
├── dokumentacja/         prezentacje i skrypt z seminarium (oraz lokalnie to wiki)
├── backend/              serwer Express, rozdz. 6–8
└── frontend/frontend/    aplikacja React, rozdz. 9–12
```

## 3.2 Backend

```text
backend/
├── index.js                  punkt startowy: wczytuje .env, uruchamia serwer i zadania okresowe
├── package.json              zależności i skrypty npm
├── prisma7.config.ts         konfiguracja narzędzia Prisma (gdzie schemat, skąd adres bazy)
├── .env.example              wzór pliku z sekretami (prawdziwy .env nie trafia do gita)
├── test.http                 przykładowe żądania do ręcznego testowania API
├── prisma/
│   ├── schema.prisma         schemat bazy danych: tabele, kolumny, relacje, indeksy
│   └── seed.sql              dane startowe: 3 plany i 5 szablonów
├── ssr/                      (generowany, nie ma go w gicie) paczka renderPage.cjs z frontendu
└── src/
    ├── app.js                składa aplikację Express: kolejność middleware i tras
    ├── db.js                 połączenie z bazą: pula pg + klient Prisma
    ├── stripe.js             klient API Stripe
    ├── billing.js            logika subskrypcji: klient Stripe, synchronizacja, zmiany planu
    ├── storage.js            pliki w R2: podpisane adresy, usuwanie katalogów
    ├── render.js             wywołuje paczkę SSR, żeby zamienić treść strony na HTML
    ├── jobs.js               zadania co godzinę: resynchronizacja subskrypcji, usuwanie szkiców
    ├── middleware/
    │   ├── session.js        sesje zapisane w tabeli session, ustawienia ciasteczka
    │   ├── requireAuth.js    wpuszcza dalej tylko zalogowanych
    │   ├── limiters.js       limity liczby żądań: logowanie, rejestracja, wgrywanie zdjęć
    │   └── errors.js         odpowiedź 404 dla /api i wspólna obsługa błędów
    ├── utils/
    │   ├── users.js          hasła, e-maile, sesje, widoki danych użytkownika
    │   ├── plans.js          stałe planów i funkcja „jaki plan ma użytkownik”
    │   ├── limits.js         egzekwowanie limitów po zmianie planu
    │   ├── slugs.js          walidacja adresów stron, adresy zarezerwowane
    │   └── ids.js            bezpieczne parsowanie identyfikatorów z adresu URL
    └── routes/
        ├── auth.js           /api/auth: rejestracja, logowanie, „kim jestem”, wylogowanie
        ├── account.js        /api/account: dane konta, zmiana profilu, e-maila, hasła, usunięcie
        ├── pages.js          /api/pages: lista, tworzenie, odczyt, zapis, usuwanie, publikacja
        ├── slugs.js          /api/slugs/check: czy adres jest wolny
        ├── templates.js      /api/templates: lista aktywnych szablonów
        ├── plans.js          /api/plans: lista planów z cenami
        ├── uploads.js        /api/uploads/presign: podpisany adres do wgrania zdjęcia
        ├── billing.js        /api/billing: zakup, zmiana planu, panel Stripe, synchronizacja
        ├── webhook.js        /api/billing/webhook: powiadomienia od Stripe
        └── site.js           /{adres}: serwowanie opublikowanych stron i strona 404
```

## 3.3 Frontend

```text
frontend/frontend/
├── index.html                szablon strony aplikacji: tytuł, opis, czcionki
├── vite.config.js            proxy /api w trybie deweloperskim, budowanie paczki SSR
├── eslint.config.js          reguły sprawdzania kodu
├── package.json              zależności i skrypty npm
├── .env.development          VITE_SITE_URL dla lokalnego środowiska
├── .env.production           VITE_SITE_URL dla produkcji (puste = bieżąca domena)
├── public/                   pliki kopiowane bez zmian
│   ├── favicon.svg
│   ├── logo.svg              logo w nawigacji, stopce i na karcie logowania
│   ├── thumbnails/           zdjęcia szablonów do galerii i strony głównej (.webp)
│   └── home/                 zrzuty edytora i panelu konta na stronę główną
└── src/
    ├── main.jsx              punkt startowy: style globalne, render <App />
    ├── App.jsx               trasy aplikacji
    ├── index.css             style globalne części publicznej: kolory, przyciski, formularze, nawigacja
    ├── site.js               adres, pod którym działają opublikowane strony
    ├── api/
    │   ├── client.js         skonfigurowany axios (baza /api, ciasteczka, timeout)
    │   └── errors.js         zamiana błędu żądania na komunikat dla użytkownika
    ├── context/
    │   └── AuthContext.jsx   kto jest zalogowany: stan dostępny w całej aplikacji
    ├── assets/
    │   ├── components/       AppLayout (nawigacja, stopka), ProtectedRoute
    │   └── shared/fonts.js   lista czcionek dostępnych w szablonach
    ├── lang/                 tłumaczenia PL/EN: lang.js (t, useLang), translations.js, LangButton.jsx
    ├── ssr/
    │   └── renderPage.jsx    funkcja zamieniająca treść strony na pełny dokument HTML
    └── pages/
        ├── templates/        szablony stron, rozdz. 10
        │   ├── registry.js   rejestr: łączy definicje szablonów z polami SEO i efektów
        │   ├── themeOptions.js / .css   wspólne ustawienia wyglądu (zaokrąglenia, animacje)
        │   ├── seo.js        pola SEO wspólne dla wszystkich szablonów
        │   ├── maps.js       link do Google Maps z adresu
        │   ├── assets.js     adres zdjęć domyślnych szablonów
        │   └── bistro/, eventInvite/, localBusiness/, portfolioMinimal/, resumeClassic/
        │       ├── definition.js     pola, wartości domyślne, presety kolorów
        │       ├── Komponent.jsx     wygląd strony (React)
        │       └── *.module.css      style szablonu
        ├── editor/           edytor, rozdz. 11
        │   ├── EditorPage.jsx    pobiera stronę i wybiera szablon
        │   ├── Editor.jsx        układ edytora: pasek, formularz, podgląd
        │   ├── PageEdit.jsx      generuje formularz z listy pól
        │   ├── PreviewFrame.jsx  podgląd w ramce iframe
        │   ├── PublishModal.jsx  okno publikacji: adres, publikuj, wyłącz
        │   ├── useAutosave.js    automatyczny zapis i tworzenie szkicu
        │   ├── contentState.js   operacje na zagnieżdżonym obiekcie treści
        │   ├── editorContext.js  przekazanie ensurePageId do pól zdjęć
        │   ├── editor.css
        │   └── fields/           komponenty pól formularza (tekst, kolor, zdjęcie, lista…)
        ├── home/             strona główna: Home.jsx, home.css, rozdz. 12.1
        ├── auth/             logowanie i rejestracja: AuthPage.jsx, auth.css, rozdz. 12.2
        ├── templateGallery/  galeria szablonów, rozdz. 12.3
        └── account/          panel konta: zakładki Strony, Plan, Ustawienia, rozdz. 12.4
```

# 4. Uruchomienie i konfiguracja

## 4.1 Zmienne środowiskowe backendu

Sekrety i ustawienia zależne od środowiska są w pliku `backend/.env`, który **nie trafia do gita** (jest w `.gitignore`). Wzór bez wartości to `backend/.env.example`. Plik wczytuje biblioteka `dotenv` w pierwszej linii `backend/index.js`, a wartości są potem dostępne jako `process.env.NAZWA`.

| Zmienna | Gdzie używana | Do czego służy |
|---|---|---|
| `DATABASE_URL` | `src/db.js`, `prisma7.config.ts` | Adres bazy: `postgresql://użytkownik:hasło@host:5432/pagecraft` |
| `SESSION_SECRET` | `src/middleware/session.js` | Klucz do podpisywania ciasteczka sesji. Bez niego nie da się podrobić identyfikatora sesji. Musi być długim, losowym ciągiem |
| `PORT` | `index.js` | Port serwera, domyślnie 3000 |
| `R2_ENDPOINT` | `src/storage.js` | Adres API S3 konta Cloudflare R2 |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | `src/storage.js` | Klucze dostępu do R2 |
| `R2_BUCKET` | `src/storage.js` | Nazwa bucketu na zdjęcia użytkowników |
| `R2_PUBLIC_URL` | `src/storage.js` | Publiczny adres bucketu, z którego przeglądarki pobierają zdjęcia |
| `STRIPE_SECRET_KEY` | `src/stripe.js` | Tajny klucz API Stripe (`sk_test_...` w trybie testowym) |
| `STRIPE_WEBHOOK_SECRET` | `src/routes/webhook.js` | Sekret do weryfikacji podpisu webhooków (`whsec_...`) |
| `APP_URL` | `src/routes/billing.js` | Adres aplikacji, np. `https://pg-craft.com`. Używany w adresach powrotu ze Stripe |
| `NODE_ENV` | `src/app.js`, `src/middleware/session.js` | `production` włącza ciasteczko tylko po HTTPS i zaufanie do proxy. Ustawiane w Dockerfile |

Identyfikatory cen planów Basic i Pro **nie są** w zmiennych środowiskowych. Są w kolumnie `plans.stripe_price_id` w bazie i trzeba je wpisać ręcznie po utworzeniu cen w panelu Stripe (rozdz. [13.2](#132-płatności-od-początku-do-końca)).

**Na serwerze** plik `.env` leży w katalogu głównym repozytorium, obok `docker-compose.yml`. Zawiera wszystkie powyższe zmienne oraz `POSTGRES_PASSWORD` (hasło bazy w kontenerze). `DATABASE_URL` jest tam nadpisywany przez `docker-compose.yml`, tak żeby wskazywał na kontener `db` (rozdz. [14.3](#143-docker-composeyml-trzy-kontenery)).

## 4.2 Zmienne środowiskowe frontendu

Vite udostępnia w kodzie przeglądarki tylko zmienne z przedrostkiem `VITE_` i **wkleja ich wartości do paczki podczas budowania**. Każdy może je zobaczyć w pobranym JavaScripcie, więc nie wolno tam umieszczać sekretów.

| Zmienna | Plik | Wartość | Do czego |
|---|---|---|---|
| `VITE_SITE_URL` | `.env.development` | `http://localhost:3000` | Lokalnie opublikowane strony serwuje bezpośrednio Express na porcie 3000, bo serwer Vite przekazuje do backendu tylko `/api` |
| `VITE_SITE_URL` | `.env.production` | puste | Pusta wartość oznacza bieżącą domenę (`window.location.origin`), czyli `https://pg-craft.com` |
| `VITE_ASSETS_URL` | (nieustawiona) | domyślnie `https://cdn.pg-craft.com/templates` | Skąd brać zdjęcia domyślne szablonów (`src/pages/templates/assets.js`) |

## 4.3 Skrypty npm

**Backend** (`backend/package.json`):

| Polecenie | Co robi |
|---|---|
| `npm start` | `node index.js`, czyli uruchomienie serwera (tak działa w Dockerze) |
| `npm run dev` | `nodemon index.js`, czyli serwer z automatycznym restartem po zmianie pliku |
| `npm run db:push` | `prisma db push`: dopasowuje tabele w bazie do `schema.prisma` |
| `npm run db:generate` | `prisma generate`: generuje klienta Prisma (kod z metodami `prisma.pages.findMany` itd.) na podstawie schematu |

**Frontend** (`frontend/frontend/package.json`):

| Polecenie | Co robi |
|---|---|
| `npm run dev` | Serwer deweloperski Vite na porcie 5173 |
| `npm run build` | Buduje aplikację do katalogu `dist/` |
| `npm run build:ssr` | `vite build --ssr`: buduje paczkę SSR do `backend/ssr/renderPage.cjs` |
| `npm run lint` | Sprawdza kod ESLintem |
| `npm run preview` | Podgląd zbudowanej aplikacji z `dist/` |

## 4.4 Uruchomienie lokalne krok po kroku

1. Uruchom PostgreSQL i utwórz bazę `pagecraft`.
2. W `backend/`: `npm install`, skopiuj `.env.example` do `.env` i uzupełnij wartości.
3. Utwórz tabele: `npm run db:push`, a potem wygeneruj klienta: `npm run db:generate`.
4. Wczytaj dane startowe: `psql -d pagecraft -f prisma/seed.sql`.
5. Jeśli chcesz testować płatności, wpisz identyfikatory cen testowych Stripe, np. `UPDATE plans SET stripe_price_id = 'price_...' WHERE name = 'basic';` (to samo dla `pro`).
6. Uruchom backend: `npm run dev`.
7. W `frontend/frontend/`: `npm install`, potem `npm run build:ssr`. **Paczkę SSR trzeba przebudować po każdej zmianie szablonu**, inaczej publikacja użyje starej wersji. Bez paczki publikacja kończy się błędem 500.
8. Uruchom frontend: `npm run dev` i otwórz `http://localhost:5173`.
9. Webhooki Stripe lokalnie: narzędzie Stripe CLI (`stripe listen --forward-to localhost:3000/api/billing/webhook`) przekazuje zdarzenia do lokalnego serwera i podaje sekret `whsec_...` do wpisania w `.env`.

## 4.5 Plik `backend/test.http`

To plik dla rozszerzenia REST Client w VS Code. Każdy blok rozdzielony `###` to jedno żądanie, które można wysłać jednym kliknięciem. Rozszerzenie zapamiętuje ciasteczko sesji z logowania, a zapis `# @name created` pozwala użyć odpowiedzi w kolejnych żądaniach, np. `{{created.response.body.page.id}}`.

Uwaga: żądanie `GET {{api}}/public/pages/...` jest nieaktualne. Takiego endpointu już nie ma, bo opublikowane strony są serwowane pod `/{adres}` (rozdz. [7.9](#79-routessitejs-serwowanie-opublikowanych-stron)).

## 4.6 Pliki ignorowane przez git i Dockera

- **`.gitignore`** (główny) wyklucza: `node_modules/`, `certs/` i `certbot/` (certyfikaty na serwerze), wszystkie `.env` oprócz `.env.example` i dwóch plików frontendu bez sekretów, katalogi buildów (`dist/`, `backend/generated/`), logi i pliki edytorów.
- **`backend/.gitignore`** dodatkowo wyklucza `/ssr`, bo paczka SSR jest generowana.
- **`.dockerignore`** sprawia, że do obrazu Dockera nie trafiają: `node_modules` (instalowane od nowa w obrazie), `dist`, `backend/ssr`, `backend/generated`, `backend/.env` (sekrety podawane są przez docker-compose) i `.git`.
- **`.git/info/exclude`** działa jak `.gitignore`, ale tylko na Twoim komputerze i nie jest częścią repozytorium. Trzymasz tam lokalne foldery narzędzi i ten dokument.

# 5. Baza danych

## 5.1 Model danych w jednym rysunku

```text
 ┌────────────┐ 1        * ┌──────────────┐ *        1 ┌─────────────┐
 │   users    │────────────│    pages     │────────────│  templates  │
 └────────────┘            └──────────────┘            └─────────────┘
       │ 1
       │
       │ *
 ┌───────────────┐ *        1 ┌────────────┐
 │ subscriptions │────────────│   plans    │
 └───────────────┘            └────────────┘

 ┌────────────┐
 │  session   │   osobna tabela sesji logowania; numer użytkownika jest w polu JSON
 └────────────┘
```

- Użytkownik ma wiele stron. Każda strona należy do jednego użytkownika i powstała z jednego szablonu.
- Użytkownik może mieć wiele subskrypcji (historia: stare anulowane i bieżąca). Każda subskrypcja dotyczy jednego planu.
- Plan „free” nie ma subskrypcji. Użytkownik bez aktywnej subskrypcji jest po prostu na planie darmowym.

## 5.2 Prisma: jak to działa

Prisma to ORM (Object-Relational Mapping), czyli narzędzie, które pozwala pracować z bazą przez obiekty JavaScript zamiast pisać SQL ręcznie. Składa się z trzech części:

1. **Schemat** (`backend/prisma/schema.prisma`): jedno źródło prawdy o tabelach, kolumnach, relacjach i indeksach.
2. **CLI** (polecenia `prisma db push`, `prisma generate`): tworzy tabele w bazie na podstawie schematu i generuje kod klienta.
3. **Klient** (`@prisma/client`): obiekt `prisma` z metodami dla każdej tabeli, np. `prisma.pages.findMany({ where: { user_id: 5 } })`. Edytor podpowiada nazwy kolumn, a Prisma sama buduje bezpieczne zapytanie SQL z parametrami, co chroni przed SQL injection.

### Początek schematu

```prisma
generator client {
provider = "prisma-client-js"
previewFeatures = ["partialIndexes"]
}

datasource db {
  provider = "postgresql"
}
```

- `generator client` mówi, że generujemy klienta JavaScript.
- `previewFeatures = ["partialIndexes"]` włącza funkcję w wersji testowej: **indeksy częściowe**, czyli indeksy obejmujące tylko wiersze spełniające warunek (opisane w 5.5).
- `datasource db` wybiera bazę PostgreSQL. W Prisma 7 adres bazy nie jest już w schemacie, tylko w pliku konfiguracyjnym.

### `backend/prisma7.config.ts`

```ts
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
```

To konfiguracja dla poleceń CLI (`db push`, `generate`). Wczytuje `.env`, wskazuje plik schematu i adres bazy. Skrypty npm przekazują ją flagą `--config prisma7.config.ts`. Ścieżka `prisma/migrations` jest ustawiona, ale katalogu migracji nie ma, bo projekt używa `db push` (patrz niżej).

> **Dlaczego tak?** `prisma db push` porównuje schemat z bazą i od razu wprowadza różnice, bez tworzenia plików migracji. To wygodne, gdy schemat często się zmienia. Wadą jest brak historii zmian i ryzyko utraty danych przy zmianach niszczących (np. usunięcie kolumny). Przy dalszym rozwoju produkcyjnej aplikacji warto przejść na `prisma migrate`, które zapisuje każdą zmianę jako plik SQL.

## 5.3 Tabele kolumna po kolumnie

### `users`: konta użytkowników

| Kolumna | Typ | Znaczenie |
|---|---|---|
| `id` | Int, autoinkrementacja | Klucz główny |
| `name`, `surname` | VARCHAR(100) | Imię i nazwisko |
| `email` | VARCHAR(255), unikalny | E-mail zapisany małymi literami bez spacji na końcach (normalizacja w `normalizeEmail`), dlatego `Jan@X.pl` i `jan@x.pl` to ten sam użytkownik |
| `password_hash` | VARCHAR(255) | Skrót hasła z bcrypt. Samego hasła nigdzie się nie zapisuje |
| `stripe_customer_id` | VARCHAR(255), unikalny, może być NULL | Identyfikator klienta w Stripe (`cus_...`). Tworzony przy pierwszej płatności |
| `created_at` | Timestamp | Data rejestracji. Używana też w kluczu idempotencji Stripe (rozdz. [8.2](#82-backendsrcstripejs-i-backendsrcbillingjs)) |

### `plans`: plany cenowe

| Kolumna | Typ | Znaczenie |
|---|---|---|
| `id` | Int | Klucz główny |
| `name` | VARCHAR(50), unikalny | `free`, `basic` albo `pro`. Kod szuka planów po nazwie |
| `price_cents` | Int, domyślnie 0 | Cena w groszach: 900 = 9 zł |
| `max_active_pages` | Int | Ile stron można opublikować w tym planie |
| `stripe_price_id` | VARCHAR(255), unikalny, może być NULL | Identyfikator ceny w Stripe. Plan bez niego nie może być kupiony (dotyczy planu free) |

> **Dlaczego tak?** Ceny trzymamy w groszach jako liczby całkowite, bo liczby zmiennoprzecinkowe nie zapisują dokładnie ułamków dziesiętnych (np. 0,1 + 0,2 ≠ 0,3). Stripe też liczy w najmniejszej jednostce waluty.

### `subscriptions`: subskrypcje (kopia stanu ze Stripe)

| Kolumna | Typ | Znaczenie |
|---|---|---|
| `id` | Int | Klucz główny |
| `user_id` | Int → `users.id` | Właściciel |
| `plan_id` | Int → `plans.id` | Wykupiony plan |
| `status` | VARCHAR(20) | Status skopiowany ze Stripe: `active`, `trialing`, `past_due`, `canceled`, `incomplete`, `unpaid` itd. Za aktywne uznajemy tylko `active`, `trialing` i `past_due` |
| `provider_subscription_id` | VARCHAR(255), unikalny | Identyfikator subskrypcji w Stripe (`sub_...`). Po nim synchronizacja rozpoznaje, który wiersz zaktualizować |
| `current_period_end` | Timestamp | Koniec bieżącego okresu rozliczeniowego (data odnowienia) |
| `cancel_at` | Timestamp | Kiedy subskrypcja się zakończy, jeśli użytkownik ją anulował. NULL, jeśli będzie się odnawiać |
| `scheduled_plan_id` | Int, może być NULL | Plan, który wejdzie od następnego okresu (zaplanowane obniżenie). Zwykła liczba, bez relacji w schemacie |
| `scheduled_at` | Timestamp | Kiedy zaplanowana zmiana wejdzie w życie |
| `created_at`, `updated_at` | Timestamp | Daty utworzenia i ostatniej zmiany. `updated_at` ustawia Prisma automatycznie (`@updatedAt`) |

> **Dlaczego tak?** Prawdziwy stan subskrypcji jest w Stripe. Kopia w bazie pozwala sprawdzać plan i limity szybko, bez pytania Stripe przy każdym żądaniu, oraz w transakcji bazy razem z innymi danymi (np. przy publikacji). Kopię odświeża funkcja `syncCustomer` (rozdz. [8.2](#82-backendsrcstripejs-i-backendsrcbillingjs)).

### `templates`: szablony dostępne w galerii

| Kolumna | Typ | Znaczenie |
|---|---|---|
| `id` | Int | Klucz główny |
| `name` | VARCHAR(100) | Nazwa po angielsku, np. `Bistro`. Frontend tłumaczy ją na polski |
| `thumbnail_url` | VARCHAR(500) | Ścieżka miniatury do galerii, np. `/thumbnails/bistro.webp` |
| `category` | VARCHAR(50) | Kategoria do filtrów: `portfolio`, `business`, `food`, `event`, `resume` |
| `component_key` | VARCHAR(50), unikalny | Klucz łączący wiersz w bazie z kodem szablonu we frontendzie, np. `bistro`, `portfolio_minimal` |
| `is_active` | Boolean, domyślnie true | Pozwala ukryć szablon w galerii bez usuwania go (strony z niego nadal działają) |

> **Dlaczego tak?** Szablony istnieją w dwóch miejscach: w bazie (lista, kategorie, miniatury, możliwość wyłączenia) i w kodzie frontendu (pola, wygląd). `component_key` łączy jedno z drugim. Dzięki wierszowi w bazie strona ma klucz obcy `template_id`, a backend może sprawdzić, czy szablon istnieje i jest aktywny, zanim utworzy stronę.

### `pages`: strony użytkowników

| Kolumna | Typ | Znaczenie |
|---|---|---|
| `id` | Int | Klucz główny. Widoczny w adresie edytora: `/editor/12` |
| `user_id` | Int → `users.id` | Właściciel |
| `template_id` | Int → `templates.id` | Szablon, z którego powstała strona |
| `title` | VARCHAR(100), domyślnie „Untitled page” | Tytuł widoczny w panelu konta i w edytorze |
| `slug` | VARCHAR(255), może być NULL | Adres strony, np. `bistro-pod-lipa`. Szkic, który nigdy nie był publikowany, ma NULL |
| `status` | Boolean, domyślnie false | `true` = opublikowana, `false` = szkic |
| `content` | JSON, domyślnie `{}` | **Bieżąca treść** edytowana w edytorze (autozapis zapisuje tutaj) |
| `published_content` | JSON, może być NULL | Kopia treści z chwili publikacji |
| `published_html` | TEXT, może być NULL | **Gotowy HTML** strony, który widzą odwiedzający |
| `published_at` | Timestamp | Kiedy opublikowano. Po obniżeniu planu zostają strony opublikowane najwcześniej, a wyłączane są te opublikowane najpóźniej |
| `pending_deletion_at` | Timestamp | Data zaplanowanego usunięcia szkicu ponad limit. NULL, jeśli nic nie grozi |
| `created_at`, `updated_at` | Timestamp | Daty utworzenia i ostatniej zmiany |

Kilka ważnych zachowań:

- **Szkic a wersja opublikowana.** Edycja opublikowanej strony zmienia tylko `content`. Odwiedzający widzą `published_html` aż do ponownego kliknięcia „Aktualizuj” w edytorze. Dzięki temu można spokojnie poprawiać stronę na żywo.
- **`published_content` jest tylko zapisywana**, nigdzie nie jest odczytywana. To dokładna treść, z której powstał HTML. Może się przydać np. do ponownego wygenerowania HTML wszystkich stron po zmianie szablonu albo do pokazania, czy szkic różni się od wersji opublikowanej.
- **Wyłączenie publikacji nie zwalnia adresu.** `POST /unpublish` czyści `published_*` i ustawia `status = false`, ale `slug` zostaje. Inny użytkownik nie może zająć tego adresu, a właściciel może opublikować stronę ponownie pod tym samym adresem. Adres zwalnia się dopiero po usunięciu strony.

### `session`: sesje logowania

| Kolumna | Typ | Znaczenie |
|---|---|---|
| `sid` | VARCHAR, klucz główny | Identyfikator sesji (ten sam, który jest podpisany w ciasteczku `connect.sid`) |
| `sess` | JSON | Dane sesji: ustawienia ciasteczka i `userId` zalogowanego użytkownika |
| `expire` | Timestamp, indeks | Kiedy sesja wygasa. Biblioteka co 15 minut usuwa przeterminowane wiersze |

Format tej tabeli narzuca biblioteka `connect-pg-simple`. Jest opisana w schemacie Prisma po to, żeby `db push` ją utworzył i żeby jej nie usunął jako „nieznanej”.

## 5.4 Relacje i usuwanie

| Relacja | `onDelete` | Co to znaczy |
|---|---|---|
| `pages.user_id → users` | `Cascade` | Usunięcie użytkownika usuwa jego strony |
| `subscriptions.user_id → users` | `Cascade` | Usunięcie użytkownika usuwa jego subskrypcje |
| `pages.template_id → templates` | `NoAction` | Nie da się usunąć szablonu, którego używa jakaś strona. Do ukrywania służy `is_active` |
| `subscriptions.plan_id → plans` | `NoAction` | Nie da się usunąć planu, który ma subskrypcje |

Trasa usuwania konta i tak usuwa strony i subskrypcje jawnie w jednej transakcji (rozdz. [7.3](#73-routesaccountjs-apiaccount)), więc kaskada jest dodatkowym zabezpieczeniem na poziomie bazy.

## 5.5 Indeksy

Indeks to struktura, która przyspiesza wyszukiwanie po kolumnie, podobnie jak skorowidz w książce. Indeks unikalny dodatkowo pilnuje, żeby wartości się nie powtarzały.

| Indeks | Na czym | Po co |
|---|---|---|
| `idx_pages_slug` | `pages.slug`, unikalny, **tylko gdy slug nie jest NULL** | Dwie strony nie mogą mieć tego samego adresu, a szkice bez adresu nie przeszkadzają sobie. Przyspiesza też szukanie strony przy każdym wejściu gościa |
| `idx_pages_pending_deletion` | `pages.pending_deletion_at`, **tylko gdy nie jest NULL** | Zadanie okresowe szybko znajduje szkice do usunięcia. Indeks jest mały, bo obejmuje tylko kilka oznaczonych wierszy |
| `idx_pages_user_id` | `pages.user_id` | Szybka lista stron użytkownika |
| `idx_subscriptions_user_id` | `subscriptions.user_id` | Szybkie szukanie subskrypcji użytkownika |
| `IDX_session_expire` | `session.expire` | Szybkie usuwanie przeterminowanych sesji |
| unikalne | `users.email`, `users.stripe_customer_id`, `plans.name`, `plans.stripe_price_id`, `subscriptions.provider_subscription_id`, `templates.component_key` | Wartości nie mogą się powtarzać. Przy próbie duplikatu Prisma zgłasza błąd `P2002`, który trasy zamieniają na czytelny komunikat |

Fragment schematu z indeksami częściowymi:

```prisma
slug String? @unique(map: "idx_pages_slug", where: raw("(slug IS NOT NULL)")) @db.VarChar(255)

@@index([pending_deletion_at], map: "idx_pages_pending_deletion", where: raw("(pending_deletion_at IS NOT NULL)"))
```

`map` nadaje indeksowi nazwę w bazie, a `where: raw(...)` to warunek indeksu częściowego zapisany w SQL.

## 5.6 Dane startowe: `backend/prisma/seed.sql`

```sql
INSERT INTO plans (name, price_cents, max_active_pages) VALUES
  ('free', 0, 0),
  ('basic', 900, 1),
  ('pro', 2900, 3)
ON CONFLICT (name) DO NOTHING;

INSERT INTO templates (name, category, component_key, thumbnail_url) VALUES
  ('Portfolio Minimal', 'portfolio', 'portfolio_minimal', '/thumbnails/portfolio_minimal.webp'),
  -- ... pozostałe 4 szablony: Lokalna firma, Bistro, Zaproszenie, CV
ON CONFLICT (component_key) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  thumbnail_url = EXCLUDED.thumbnail_url;
```

- Skrypt można uruchamiać wielokrotnie bez błędów i duplikatów, bo `ON CONFLICT` mówi bazie, co zrobić, gdy wiersz z taką nazwą lub kluczem już istnieje.
- Dla **planów** `DO NOTHING`, czyli nic nie zmieniaj. Dzięki temu ponowne uruchomienie nie nadpisze cen ani wpisanych ręcznie `stripe_price_id`.
- Dla **szablonów** `DO UPDATE`, czyli odśwież nazwę, kategorię i miniaturę. `EXCLUDED` oznacza wartości z wiersza, który próbowaliśmy wstawić. Tak aktualizuje się listę szablonów po zmianach: w wersji `praca` nazwy szablonów zmieniono na polskie i wystarczyło ponownie uruchomić skrypt.

Nazwy szablonów z bazy nie są tłumaczone. Galeria i strona główna pokazują je w obu wersjach językowych tak, jak są zapisane w tabeli `templates`.

## 5.7 Jak wygląda treść strony (`pages.content`)

Treść to jeden obiekt JSON. Jego struktura zależy od szablonu i wynika z `defaultContent` w definicji szablonu (rozdz. [10.2](#102-anatomia-definitionjs)). Skrócony przykład dla szablonu Bistro:

```json
{
  "theme": { "primaryColor": "#9c3d2e", "backgroundColor": "#fbf7f2", "textColor": "#2b211c",
             "font": "Outfit", "headingFont": "Playfair Display",
             "radius": "soft", "motion": "subtle", "hover": "lift" },
  "hero": { "name": "Bistro Pod Lipą", "tagline": "Kuchnia sezonowa w centrum Łodzi",
            "image": "https://cdn.pg-craft.com/templates/bistro/hero.webp", "buttonText": "Zarezerwuj stolik" },
  "menu": { "heading": "Menu", "items": [ { "name": "Żurek na zakwasie", "description": "...", "price": "24 zł" } ] },
  "contact": { "address": "ul. Piotrkowska 120, 90-006 Łódź", "phone": "+48 42 123 45 67" },
  "socials": [ { "name": "Instagram", "url": "https://instagram.com" } ],
  "seo": { "title": "", "description": "", "image": "" }
}
```

> **Dlaczego tak?** Każdy szablon ma inne sekcje, więc osobne tabele dla każdej sekcji każdego szablonu byłyby bardzo skomplikowane i wymagałyby zmiany bazy przy każdym nowym szablonie. JSON w PostgreSQL pozwala zapisać dowolną strukturę, a jej poprawność jest kontrolowana przez definicję szablonu we frontendzie. Backend pilnuje tylko, żeby był to obiekt i żeby nie przekraczał 100 KB. Wadą jest to, że baza nie sprawdza zawartości. Nie przeszkadza to, bo treść strony nie jest nigdzie przeszukiwana ani łączona z innymi danymi.

# 6. Backend: fundamenty

Backend to aplikacja Node.js z frameworkiem Express 5. Używa modułów CommonJS (`require` / `module.exports`). Ten rozdział opisuje pliki, które nie są trasami API: start serwera, kolejność middleware, połączenie z bazą, sesje, limity żądań i funkcje pomocnicze.

**Middleware** to funkcja `(req, res, next)`, przez którą przechodzi żądanie, zanim trafi do właściwej trasy. Może coś dodać do żądania (np. sesję), przerwać je odpowiedzią (np. 401) albo wywołać `next()`, żeby przekazać je dalej. Kolejność rejestrowania middleware ma znaczenie, bo żądanie przechodzi przez nie po kolei.

## 6.1 `backend/index.js`: start serwera

```js
require('dotenv').config();
const app = require('./src/app');
const { startJobs } = require('./src/jobs');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Serwer wystartował pod adresem http://localhost:${PORT}`);
    startJobs();
});
```

1. `dotenv.config()` wczytuje `.env` do `process.env`. **Musi być pierwszą linią**, bo kolejne moduły czytają zmienne już przy imporcie. Na przykład `src/stripe.js` tworzy klienta Stripe z kluczem, a `src/storage.js` klienta R2.
2. `app` to skonfigurowana aplikacja Express z `src/app.js`. Konfiguracja jest oddzielona od uruchomienia (`listen`), więc aplikację można zaimportować bez startowania serwera, np. w testach.
3. Po starcie serwera uruchamiane są zadania okresowe (`startJobs`, rozdz. [8.5](#85-backendsrcjobsjs-zadania-co-godzinę)).

## 6.2 `backend/src/app.js`: składanie aplikacji

```js
const app = express();

if (process.env.NODE_ENV === 'production') {
    app.set('trust proxy', 1);
}

app.post('/api/billing/webhook', express.raw({ type: 'application/json' }), stripeWebhook);
app.use(express.json({ limit: '200kb' }));
app.use(sessionMiddleware);
app.use('/api/slugs', slugsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/api/plans', plansRoutes);
app.use('/api/pages', pagesRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/uploads', uploadsRoutes);
app.use('/api', notFound);
app.use(siteRoutes);
app.use(errorHandler);
```

Droga żądania przez aplikację:

```text
żądanie
  ├─ trust proxy (tylko na produkcji)
  ├─ POST /api/billing/webhook ── surowe body ──► stripeWebhook   (przed express.json!)
  ├─ express.json: body JSON → req.body (maks. 200 KB)
  ├─ sesja: ciasteczko → wiersz w tabeli session → req.session
  ├─ /api/slugs, /api/auth, /api/account, /api/plans,
  │  /api/pages, /api/billing, /api/templates, /api/uploads
  ├─ /api/... (nic nie pasowało) ──► 404 w JSON
  ├─ siteRoutes: GET /{adres} ──► opublikowana strona albo strona 404 w HTML
  └─ errorHandler: błędy, których nie obsłużyła trasa
```

Wyjaśnienie poszczególnych elementów:

- **`trust proxy`.** Na produkcji przed Express stoi nginx, więc dla Express każde żądanie przychodzi „od nginx”. Ustawienie `trust proxy = 1` mówi: ufaj jednemu pośrednikowi i czytaj prawdziwe dane klienta z nagłówków, które on dodaje. Dzięki temu `req.ip` to adres użytkownika z `X-Forwarded-For`, co jest potrzebne limitom żądań. `req.secure` jest prawdą na podstawie `X-Forwarded-Proto: https`, a bez tego `express-session` nie wysłałby ciasteczka z flagą `secure`.
- **Brak CORS.** CORS to mechanizm przeglądarki, który blokuje żądania JavaScriptu do innej domeny, chyba że serwer na nie pozwoli. Wersja biznesowa miała middleware `cors` dla `localhost:5173`, ale nie był potrzebny: lokalnie żądania `/api` przechodzą przez proxy Vite, a na produkcji przez nginx, więc przeglądarka zawsze widzi aplikację i API pod jednym adresem. W wersji `praca` został usunięty razem z paczką `cors`.
- **Webhook Stripe przed `express.json`.** Stripe podpisuje każde powiadomienie, a podpis liczy się z dokładnych bajtów treści. Gdyby `express.json` najpierw zamienił treść na obiekt, oryginalnych bajtów by nie było i weryfikacja podpisu zawsze by się nie udała. Dlatego ta jedna trasa dostaje surowe body (`express.raw`, Buffer) i jest zarejestrowana wcześniej. Przy okazji omija middleware sesji, której Stripe i tak nie ma.
- **`express.json({ limit: '200kb' })`** zamienia body w formacie JSON na obiekt `req.body`. Limit chroni przed wysyłaniem ogromnych danych. Treść strony ma osobny limit 100 KB sprawdzany w trasie.
- **`sessionMiddleware`** (rozdz. [6.4](#64-backendsrcmiddlewaresessionjs-sesje)) wczytuje sesję. Jest zarejestrowany przed trasami API, bo prawie wszystkie z niej korzystają.
- **Trasy `/api/...`.** `app.use('/api/pages', pagesRoutes)` oznacza, że router z pliku `routes/pages.js` obsługuje wszystkie adresy zaczynające się od `/api/pages`. W routerze adresy są już względne, np. `router.get('/:id')` to `GET /api/pages/:id`.
- **`app.use('/api', notFound)`.** Jeśli żaden router API nie obsłużył żądania, odpowiada 404 w JSON. Bez tego literówka w adresie API trafiłaby do routera stron publicznych i dostałaby stronę HTML przeznaczoną dla gości.
- **`siteRoutes`** na końcu obsługuje wszystkie pozostałe adresy jako adresy opublikowanych stron.
- **`errorHandler`** łapie błędy, których nie obsłużyła żadna trasa. Express 5 sam przekazuje do niego błędy z funkcji asynchronicznych (odrzucone obietnice), a Express 4 tego nie robił. Mimo to trasy mają własne bloki `try/catch`, żeby zwracać konkretne komunikaty.

## 6.3 `backend/src/db.js`: połączenie z bazą

```js
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

module.exports = { pool, prisma };
```

- `Pool` z biblioteki `pg` to **pula połączeń**. Otwieranie połączenia z bazą jest kosztowne, więc pula trzyma kilka otwartych połączeń i pożycza je kolejnym zapytaniom.
- `PrismaPg` to **adapter**: Prisma 7 wykonuje zapytania przez zwykły sterownik JavaScript `pg`, a nie przez osobny program w Ruście jak starsze wersje.
- Eksportujemy i `prisma`, i `pool`, bo tej samej puli używają trzy rzeczy: Prisma, magazyn sesji (`connect-pg-simple`) i jedno ręczne zapytanie SQL w `destroyUserSessions`. Wspólna pula oznacza mniej połączeń z bazą.
- Node.js wykonuje kod modułu tylko raz i przy kolejnych `require` zwraca ten sam obiekt. Dzięki temu cała aplikacja ma jedną pulę i jednego klienta Prisma (wzorzec singleton).

## 6.4 `backend/src/middleware/session.js`: sesje

```js
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

module.exports = session({
    store: new pgSession({
        pool: pool,
        tableName: 'session'
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: THIRTY_DAYS,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
    }
});
```

**Jak działa sesja.** Po zalogowaniu serwer tworzy wiersz w tabeli `session` z losowym identyfikatorem i zapisuje w nim `userId`. Przeglądarka dostaje ciasteczko `connect.sid` z tym identyfikatorem i podpisem. Przy każdym kolejnym żądaniu `express-session` odczytuje ciasteczko, sprawdza podpis, pobiera wiersz z bazy i udostępnia dane jako `req.session`. Trasy sprawdzają więc tylko `req.session.userId`.

| Opcja | Znaczenie |
|---|---|
| `store: pgSession` | Sesje są w PostgreSQL, a nie w pamięci procesu. Przetrwają restart serwera i nowe wdrożenie |
| `secret` | Klucz do podpisu ciasteczka (HMAC). Bez niego nie da się podrobić ani zmienić identyfikatora sesji |
| `resave: false` | Nie zapisuj sesji ponownie, jeśli się nie zmieniła. Mniej zapisów do bazy. Datę wygaśnięcia w bazie odświeża metoda `touch` magazynu |
| `saveUninitialized: false` | Nie twórz sesji dla niezalogowanych gości. Ciasteczko pojawia się dopiero po zalogowaniu |
| `maxAge` 30 dni | Ciasteczko „zapamiętaj mnie” jest ważne 30 dni od zalogowania |
| `httpOnly: true` | JavaScript na stronie nie może odczytać ciasteczka, więc nawet skrypt wstrzyknięty atakiem XSS go nie ukradnie |
| `secure` na produkcji | Ciasteczko jest wysyłane tylko przez HTTPS |
| `sameSite: 'lax'` | Przeglądarka nie dołącza ciasteczka do żądań wysyłanych z innych stron (np. formularza POST na obcej witrynie). To podstawowa ochrona przed CSRF. Ciasteczko jest wysyłane przy zwykłym kliknięciu linku do naszej strony |

**„Zapamiętaj mnie”.** Funkcja `startSession` (rozdz. [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje)) przy logowaniu bez tej opcji ustawia `req.session.cookie.expires = false`. Ciasteczko staje się wtedy ciasteczkiem sesyjnym przeglądarki i znika po jej zamknięciu. W bazie taka sesja wygasa po dobie bez aktywności (domyślny czas życia w `connect-pg-simple`, przedłużany przy każdym żądaniu). Rejestracja zawsze zapamiętuje użytkownika.

## 6.5 `backend/src/middleware/requireAuth.js`

```js
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Brak dostępu. Zaloguj się.' });
    }
    next();
}
```

Wpuszcza dalej tylko zalogowanych, a pozostałym odpowiada 401 (Unauthorized). Routery używają go na początku przez `router.use(requireAuth)`. Wtedy chroni wszystkie trasy w danym pliku: `account.js`, `pages.js`, `billing.js`, `slugs.js`, `uploads.js`. Trasy publiczne (`auth.js`, `plans.js`, `templates.js`, `site.js`) go nie mają.

## 6.6 `backend/src/middleware/errors.js`

```js
function notFound(req, res) {
    res.status(404).json({ error: 'Nie znaleziono.' });
}

function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ error: 'Przesłane dane są za duże.' });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Nieprawidłowy format danych.' });
    }
    console.error('Nieobsłużony błąd:', err);
    res.status(500).json({ error: 'Wystąpił błąd serwera.' });
}
```

- `notFound` to odpowiedź dla nieistniejących adresów API.
- `errorHandler` ma **cztery parametry**. Po tym Express rozpoznaje, że to middleware do obsługi błędów, więc parametru `next` nie można usunąć.
- `res.headersSent`: jeśli część odpowiedzi już wysłano, nie da się wysłać nowej, więc błąd trafia do domyślnej obsługi Express.
- `entity.too.large` i `entity.parse.failed` to typy błędów z `express.json`: body większe niż 200 KB (413) albo niepoprawny JSON (400).
- Inne błędy są zapisywane w logach, a użytkownik dostaje ogólny komunikat bez szczegółów technicznych, które mogłyby pomóc atakującemu.

**Format błędów w całym API** jest jednolity: `{ "error": "komunikat po polsku" }`. Frontend wyświetla pole `error` bez zmian, także w wersji angielskiej (rozdz. [9.6](#96-komunikacja-z-api), [9.9](#99-dwujęzyczność-srclang)).

## 6.7 `backend/src/middleware/limiters.js`: limity żądań

Biblioteka `express-rate-limit` liczy żądania od danego „klucza” (domyślnie adresu IP, a dla wgrywania zdjęć użytkownika) w oknie czasowym. Po przekroczeniu limitu odpowiada kodem 429 (Too Many Requests) i komunikatem z pola `message`.

```js
const { rateLimit } = require('express-rate-limit');

const FIFTEEN_MIN = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

const loginLimiter = rateLimit({
    windowMs: FIFTEEN_MIN,
    limit: 20,
    skipSuccessfulRequests: true,
    message: { error: 'Zbyt wiele prób logowania. Spróbuj ponownie za 15 minut.' }
});

const registerLimiter = rateLimit({
    windowMs: ONE_HOUR,
    limit: 5,
    message: { error: 'Zbyt wiele rejestracji z tego adresu. Spróbuj za godzinę.' }
});

const uploadLimiter = rateLimit({
    windowMs: ONE_HOUR,
    limit: 100,
    message: { error: 'Zbyt wiele uploadów. Spróbuj ponownie za godzinę.' },
    keyGenerator: (req) => 'user:' + req.session.userId
});

module.exports = { loginLimiter, registerLimiter, uploadLimiter };
```

| Limiter | Okno | Limit | Klucz | Liczy tylko błędy | Gdzie |
|---|---|---|---|---|---|
| `loginLimiter` | 15 min | 20 | IP | tak | `POST /api/auth/login` |
| `registerLimiter` | 1 h | 5 | IP | nie | `POST /api/auth/register` |
| `uploadLimiter` | 1 h | 100 | użytkownik | nie | `POST /api/uploads/presign` |

Kilka szczegółów:

- **`skipSuccessfulRequests: true`** („liczy tylko błędy”) oznacza, że udane żądania (status poniżej 400) nie zużywają limitu. Przy logowaniu liczą się więc tylko nieudane próby: 20 pomyłek w 15 minut z jednego adresu IP blokuje dalsze próby.
- **Klucz użytkownika przy wgrywaniu.** `keyGenerator` zwraca `user:<id>`, więc limit dotyczy konta, a nie adresu IP. Działa tylko za `requireAuth`, bo potrzebuje `userId` z sesji. Limit chroni przed zapełnieniem magazynu R2, bo każdy podpisany adres pozwala wgrać plik.
- **Dlaczego tylko trzy.** To miejsca, gdzie nadużycie kosztuje najwięcej: zgadywanie haseł, zakładanie kont przez boty i wgrywanie plików. Wersja biznesowa miała dodatkowe limity (np. na tworzenie stron, publikację, płatności i drugi limit logowania liczony po e-mailu). W pracy wystarczą te trzy, a pozostałe można wymienić jako kierunek rozwoju.
- Liczniki są **w pamięci procesu**: zerują się przy restarcie i nie są współdzielone między kilkoma instancjami serwera. Przy jednej instancji to wystarcza. Przy kilku trzeba by użyć wspólnego magazynu, np. Redis.

## 6.8 `backend/src/utils/ids.js`

```js
const MAX_ID = 2147483647;
function parseId(value) {
    const id = Number(value);
    if (!Number.isInteger(id) || id < 1 || id > MAX_ID) {
        return null;
    }
    return id;
}
```

Zamienia identyfikator z adresu URL (zawsze tekst, np. `"12"`) na liczbę. Zwraca `null`, jeśli to nie jest dodatnia liczba całkowita mieszcząca się w typie `INT` PostgreSQL (maksymalnie 2 147 483 647). Bez tego `/api/pages/abc` albo `/api/pages/99999999999` spowodowałyby błąd Prismy i odpowiedź 500. Trasy w takim przypadku od razu odpowiadają 404.

## 6.9 `backend/src/utils/users.js`: hasła, e-maile, sesje

### Stałe

```js
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN = 8;
const PASSWORD_MAX_BYTES = 72;
const BCRYPT_ROUNDS = 12;
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', BCRYPT_ROUNDS);
```

- **`EMAIL_REGEX`** sprawdza tylko ogólny kształt: coś, małpa, coś, kropka, coś, bez spacji. Pełna walidacja zgodna z RFC jest bardzo skomplikowana, a jedynym pewnym sposobem sprawdzenia adresu jest wysłanie na niego wiadomości.
- **`PASSWORD_MAX_BYTES = 72`.** Bcrypt bierze pod uwagę tylko pierwsze 72 bajty hasła i resztę po cichu ignoruje. Dwa długie hasła różniące się dopiero po 72. bajcie miałyby ten sam skrót. Limit chroni też przed spowalnianiem serwera bardzo długimi hasłami. Liczymy **bajty, a nie znaki**, bo polskie litery zajmują w UTF-8 po 2 bajty (`Buffer.byteLength`).
- **`BCRYPT_ROUNDS = 12`** to współczynnik kosztu: 2¹² rund. Jedno haszowanie trwa ułamek sekundy, co nie przeszkadza przy logowaniu, ale bardzo spowalnia masowe zgadywanie haseł po wycieku bazy.
- **`DUMMY_HASH`** to skrót wyliczony raz przy starcie serwera. Opis niżej, przy logowaniu.

### Funkcje

**`normalizeEmail(email)`**: usuwa spacje z początku i końca, zamienia na małe litery.

**`startSession(req, userId, rememberMe)`**: loguje użytkownika.

```js
function startSession(req, userId, rememberMe) {
    return new Promise((resolve, reject) => {
        req.session.regenerate((err) => {
            if (err) return reject(err);

            req.session.userId = userId;

            if (!rememberMe) {
                req.session.cookie.expires = false;
            }

            req.session.save((err) => (err ? reject(err) : resolve()));
        });
    });
}
```

1. `express-session` ma API oparte na callbackach, więc funkcja opakowuje je w `Promise`, żeby trasy mogły użyć `await`.
2. **`regenerate`** tworzy nową sesję z nowym identyfikatorem i usuwa starą. To ochrona przed **session fixation**: atakujący, który podrzucił ofierze znany sobie identyfikator sesji przed zalogowaniem, nie może go użyć, bo po zalogowaniu identyfikator jest inny.
3. Zapisuje `userId` w sesji. Od teraz `requireAuth` przepuszcza żądania.
4. Bez „zapamiętaj mnie” ciasteczko staje się sesyjne (rozdz. [6.4](#64-backendsrcmiddlewaresessionjs-sesje)).
5. `save` jawnie zapisuje sesję w bazie przed wysłaniem odpowiedzi, żeby następne żądanie na pewno ją znalazło.

**`destroyUserSessions(userId, keepSid = '')`**: wylogowuje użytkownika na wszystkich urządzeniach oprócz wskazanej sesji.

```js
await pool.query(
    `DELETE FROM "session" WHERE (sess->>'userId')::int = $1 AND sid <> $2`,
    [userId, keepSid]
);
```

`sess->>'userId'` wyciąga pole z kolumny JSON jako tekst, a `::int` zamienia je na liczbę. `$1` i `$2` to parametry podstawiane przez sterownik, więc zapytanie jest bezpieczne przed SQL injection. Funkcja jest używana po zmianie hasła (zostaje bieżąca sesja) i przy usuwaniu konta (`keepSid` pusty, usuwane są wszystkie).

**`publicUser(user)`** zwraca `{ id, name, email }`, czyli to, czego potrzebuje nawigacja. **`accountUser(user)`** dodaje `surname` i `created_at` dla panelu konta. Dzięki tym funkcjom `password_hash` nigdy nie trafia do odpowiedzi API.

**`validateNewPassword(password)`** zwraca komunikat błędu albo `null`. Sprawdza typ, minimalną długość (8 znaków) i maksymalną (72 bajty).

**`verifyCurrentPassword(userId, password)`** zwraca użytkownika, jeśli hasło jest poprawne, a w przeciwnym razie `null`. Jest używana przed operacjami wrażliwymi: zmianą e-maila, zmianą hasła i usunięciem konta. Wymaganie hasła mimo zalogowania chroni przed kimś, kto przejmie zostawiony, zalogowany komputer.

> **Dlaczego tak?** W całym backendzie walidacja jest pisana jako funkcje zwracające „komunikat albo null” (`validateNewPassword`, `titleError`, `contentError`, `slugError`). Trasa wywołuje je kolejno i przy pierwszym błędzie odpowiada 400 z komunikatem. To prostsze niż biblioteka walidacyjna przy tak małej liczbie pól.

## 6.10 `backend/src/utils/slugs.js`: adresy stron

**Slug** to przyjazna część adresu URL, np. `bistro-pod-lipa` w `pg-craft.com/bistro-pod-lipa`.

```js
const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/;

const RESERVED_SLUGS = new Set([
    'api', 'account', 'editor', 'templates', 'landing', 'admin', 'login', 'register',
    'logout', 'assets', 'thumbnails', 'static', 'public', 'app', 'www',
    'pricing', 'about', 'contact', 'help', 'support', 'blog', 'docs',
    'terms', 'privacy', 'settings', 'dashboard', 'pagecraft'
]);
```

Wyrażenie regularne czytane od lewej:

| Fragment | Znaczenie |
|---|---|
| `^` i `$` | Cały tekst musi pasować, od początku do końca |
| `[a-z0-9]` | Pierwszy znak to mała litera lub cyfra (nie myślnik) |
| `[a-z0-9-]{1,38}` | Potem od 1 do 38 liter, cyfr lub myślników |
| `[a-z0-9]` | Ostatni znak to litera lub cyfra (nie myślnik) |

Razem daje to adres o długości od 3 do 40 znaków. Polskie znaki, spacje i wielkie litery nie są dozwolone. Frontend zamienia tytuł na poprawny adres funkcją `slugify` (rozdz. [11.11](#1111-publishmodaljsx-okno-publikacji)).

**Adresy zarezerwowane** to trasy aplikacji (`account`, `editor`, `templates`…), katalogi plików statycznych (`assets`, `thumbnails`) i nazwy, które mogą się przydać w przyszłości (`pricing`, `blog`, `terms`…). Użycie `Set` daje szybkie sprawdzanie metodą `has`.

- **`normalizeSlug(value)`** zamienia na małe litery i usuwa spacje z końców. Dla wartości, która nie jest tekstem, zwraca pusty tekst.
- **`slugError(slug)`** zwraca komunikat błędu (zły format albo adres zarezerwowany) lub `null`.

Z tych funkcji korzystają: publikacja (`routes/pages.js`), sprawdzanie dostępności (`routes/slugs.js`) i serwowanie stron (`routes/site.js`). Ten ostatni używa samego `SLUG_REGEX`, żeby odrzucić niepoprawny adres bez pytania bazy.

## 6.11 `backend/src/utils/plans.js`: jaki plan ma użytkownik

```js
const DRAFT_LIMIT = 5;
const ACTIVE_STATUSES = ['active', 'trialing', 'past_due'];

const FREE_PLAN_FALLBACK = { id: null, name: 'free', price_cents: 0, max_active_pages: 0 };
```

- `DRAFT_LIMIT`: najwięcej 5 szkiców na każdym planie.
- `ACTIVE_STATUSES`: statusy Stripe, przy których subskrypcja daje dostęp do planu. `past_due` (płatność się nie udała, Stripe ponawia próby) też daje dostęp, żeby jedna odrzucona płatność nie wyłączała od razu stron klienta.
- `FREE_PLAN_FALLBACK`: plan darmowy na wypadek, gdyby w bazie brakowało wiersza `free`.

**`publicPlan(plan)`** zwraca dane planu bez `stripe_price_id`, który jest szczegółem wewnętrznym.

**`getCurrentPlan(userId, db = prisma)`** to najważniejsza funkcja tego pliku. Odpowiada na pytanie „jaki plan ma użytkownik i ile stron może opublikować”.

```js
async function getCurrentPlan(userId, db = prisma) {
    const subscription = await db.subscriptions.findFirst({
        where: { user_id: userId, status: { in: ACTIVE_STATUSES } },
        orderBy: { created_at: 'desc' },
        include: { plans: true }
    });

    if (subscription) {
        const scheduledPlan = subscription.scheduled_plan_id
            ? await db.plans.findUnique({ where: { id: subscription.scheduled_plan_id } })
            : null;
        return {
            plan: subscription.plans,
            limit: subscription.plans.max_active_pages,
            subscription: { /* status, current_period_end, cancel_at, scheduled */ }
        };
    }

    const freePlan = await db.plans.findUnique({ where: { name: 'free' } });
    const plan = freePlan || FREE_PLAN_FALLBACK;
    return { plan, limit: plan.max_active_pages, subscription: null };
}
```

1. Szuka **najnowszej aktywnej** subskrypcji użytkownika razem z planem (`include: { plans: true }` to JOIN).
2. Jeśli ją znajdzie, limit publikacji to `max_active_pages` tego planu (Basic 1, Pro 3).
3. Jeśli jest zaplanowana zmiana (obniżenie od następnego okresu), dołącza jej opis: nazwę planu, nowy limit i datę.
4. Jeśli aktywnej subskrypcji nie ma, użytkownik jest na planie free z limitem 0.

Parametr **`db = prisma`** pozwala wywołać funkcję wewnątrz transakcji: zamiast globalnego `prisma` przekazuje się obiekt transakcji `tx`. Wtedy odczyt planu jest częścią tej samej transakcji co dalsze operacje. Korzystają z tego publikacja i `enforcePlanLimits`.

Przykładowy wynik dla planu Pro z zaplanowanym przejściem na Basic od następnego okresu:

```json
{
  "plan": { "id": 3, "name": "pro", "price_cents": 2900, "max_active_pages": 3, "stripe_price_id": "price_..." },
  "limit": 3,
  "subscription": {
    "status": "active", "current_period_end": "2027-01-15T10:00:00.000Z", "cancel_at": null,
    "scheduled": { "plan_name": "basic", "limit": 1, "at": "2027-01-15T10:00:00.000Z" }
  }
}
```

## 6.12 `backend/src/utils/limits.js`: egzekwowanie limitów

Funkcja **`enforcePlanLimits(userId)`** doprowadza strony użytkownika do zgodności z jego planem. Jest wywoływana po każdej synchronizacji subskrypcji ze Stripe (`syncCustomer`) i po usunięciu strony.

```js
async function enforcePlanLimits(userId) {
    return prisma.$transaction(async (tx) => {
        const { limit } = await getCurrentPlan(userId, tx);

        const published = await tx.pages.findMany({
            where: { user_id: userId, status: true },
            orderBy: { published_at: 'asc' },
            select: { id: true, title: true }
        });
        const unpublished = published.slice(limit);
        if (unpublished.length > 0) {
            await tx.pages.updateMany({
                where: { id: { in: unpublished.map((page) => page.id) } },
                data: { status: false, published_content: Prisma.DbNull, published_html: null, published_at: null }
            });
        }

        const drafts = await tx.pages.findMany({
            where: { user_id: userId, status: false },
            orderBy: { updated_at: 'desc' },
            select: { id: true, title: true, pending_deletion_at: true }
        });
        const toKeep = drafts.slice(0, DRAFT_LIMIT).filter((page) => page.pending_deletion_at).map((page) => page.id);
        const marked = drafts.slice(DRAFT_LIMIT).filter((page) => !page.pending_deletion_at);
        const toMark = marked.map((page) => page.id);
        const deleteAt = new Date(Date.now() + DELETION_GRACE_DAYS * DAY);

        if (toKeep.length > 0) {
            await tx.$executeRaw`UPDATE pages SET pending_deletion_at = NULL WHERE id = ANY(${toKeep})`;
        }
        if (toMark.length > 0) {
            await tx.$executeRaw`UPDATE pages SET pending_deletion_at = ${deleteAt} WHERE id = ANY(${toMark})`;
        }

        return { unpublished, marked, deleteAt };
    }, { isolationLevel: 'Serializable' });
}
```

**Krok 1: opublikowane strony.** Pobiera opublikowane strony od najwcześniej do najpóźniej opublikowanej. `published.slice(limit)` zostawia pierwsze `limit` stron, a resztę zwraca. Te strony, czyli **opublikowane najpóźniej**, wracają do szkiców. Adres (`slug`) zostaje przy stronie. `Prisma.DbNull` to sposób zapisania SQL-owego NULL w kolumnie JSON (zwykłe `null` jest dla Prismy niejednoznaczne przy JSON).

**Krok 2: szkice.** Pobiera szkice od ostatnio edytowanego. Pierwsze 5 (`DRAFT_LIMIT`) się mieści:

- `toKeep`: szkice, które się mieszczą, ale mają datę usunięcia, bo wcześniej były ponad limit. Data jest kasowana.
- `toMark`: szkice ponad limit, które jeszcze nie mają daty. Dostają datę za 14 dni. Szkice, które już ją mają, zachowują pierwotną datę, więc termin się nie przesuwa.

**Krok 3:** funkcja zwraca listę wyłączonych stron, oznaczonych szkiców i datę usunięcia. W wersji biznesowej `syncCustomer` wysyłał na tej podstawie e-mail. W wersji `praca` wynik nie jest dalej używany, a użytkownik dowiaduje się o zmianach z panelu konta: wyłączone strony mają status „Szkic”, a szkice do usunięcia pokazują datę usunięcia i ostrzeżenie (rozdz. [12.5](#125-pagestabjsx-zakładka-moje-strony)). Zwracanie wyniku można zostawić (przydaje się w testach) albo usunąć przy przepisywaniu.

Dwa szczegóły techniczne:

- **Dlaczego surowy SQL przy oznaczaniu szkiców?** Prisma przy `update` i `updateMany` automatycznie ustawia kolumnę `updated_at` (adnotacja `@updatedAt`). Gdyby oznaczenie szkicu zmieniało `updated_at`, oznaczone szkice stałyby się „ostatnio edytowanymi” i przy następnym wywołaniu wymieniłyby się miejscami z innymi. `$executeRaw` omija ten mechanizm. Zapis z odwróconym apostrofem to tzw. tagged template: Prisma zamienia `${toKeep}` na parametr zapytania, więc to nie jest sklejanie tekstu i nie grozi SQL injection.
- **Dlaczego `Serializable`?** To najsilniejszy poziom izolacji transakcji. Baza gwarantuje, że wynik jest taki, jakby transakcje wykonały się jedna po drugiej. Gdy dwie równoległe transakcje sobie przeszkadzają (np. użytkownik publikuje stronę w chwili, gdy webhook obniża plan), PostgreSQL przerywa jedną z nich błędem zamiast dopuścić stan niezgodny z limitem. W Prismie taki błąd ma kod `P2034`.

**Przykład.** Użytkownik ma plan Pro (limit 3) i opublikowane strony A (styczeń), B (luty), C (marzec) oraz 6 szkiców. Przechodzi na Basic (limit 1):

| Co | Wynik |
|---|---|
| Opublikowane | A zostaje, B i C wracają do szkiców |
| Szkice | Teraz jest ich 8: B i C są „najświeższe” (zmieniło się ich `updated_at`), za nimi 6 starych. 3 najdawniej edytowane szkice dostają datę usunięcia za 14 dni |
| Panel konta | B i C mają status „Szkic”, a 3 oznaczone szkice pokazują datę usunięcia i ostrzeżenie |
| Za 14 dni | Zadanie okresowe usuwa oznaczone szkice, jeśli użytkownik w tym czasie nie zrobił miejsca (rozdz. [8.5](#85-backendsrcjobsjs-zadania-co-godzinę)) |

# 7. Backend: trasy API

## 7.1 Wspólny wzorzec trasy

Wszystkie pliki w `backend/src/routes/` są zbudowane tak samo:

```js
const router = express.Router();
router.use(requireAuth);

router.patch('/:id', async (req, res) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(404).json(PAGE_NOT_FOUND);
        }
        const { title, content } = req.body ?? {};
        // ... walidacja: przy pierwszym błędzie return res.status(400).json({ error })
        // ... operacja na bazie z warunkiem user_id = zalogowany
        res.json({ page });
    } catch (error) {
        if (error.code === 'P2025') {
            return res.status(404).json(PAGE_NOT_FOUND);
        }
        console.error('Błąd zapisywania strony:', error);
        res.status(500).json({ error: 'Wystąpił błąd serwera.' });
    }
});
```

1. **Nigdy nie ufamy danym od klienta.** Każde pole jest sprawdzane: czy ma właściwy typ (`typeof ... === 'string'`), czy nie jest puste, czy nie jest za długie. Kontrole w formularzu frontendu są tylko wygodą dla użytkownika, bo żądanie można wysłać z pominięciem przeglądarki.
2. **`req.body ?? {}`.** Gdy żądanie nie ma treści JSON, `req.body` w Express 5 jest `undefined`, a destrukturyzacja `undefined` rzuciłaby wyjątek.
3. **Własność w warunku zapytania.** Operacje na stronach zawsze mają `user_id: req.session.userId` w `where`. Gdy ktoś poda identyfikator cudzej strony, zapytanie niczego nie znajdzie i odpowiedź będzie 404, tak samo jak dla strony nieistniejącej. Taka odpowiedź nie zdradza nawet, że strona istnieje. To ochrona przed atakiem IDOR (Insecure Direct Object Reference).
4. **Znane błędy Prismy** są zamieniane na czytelne odpowiedzi, a reszta na ogólne 500.

| Kod Prismy | Znaczenie | Odpowiedź |
|---|---|---|
| `P2002` | Naruszenie unikalności (np. e-mail lub adres strony już zajęty) | 409 |
| `P2025` | Rekord do zmiany lub usunięcia nie istnieje (albo nie spełnia warunku `user_id`) | 404 |
| `P2034` | Konflikt równoległych transakcji `Serializable` | 409 „spróbuj ponownie” |

Kody HTTP używane w API:

| Kod | Kiedy |
|---|---|
| 200 | Sukces |
| 201 | Utworzono zasób (rejestracja, nowa strona) |
| 400 | Błędne dane wejściowe |
| 401 | Niezalogowany albo złe hasło |
| 402 | Płatność wymaga potwierdzenia (3-D Secure przy zmianie planu) |
| 403 | Zalogowany, ale limit nie pozwala (szkice, publikacje) |
| 404 | Nie znaleziono (albo cudzy zasób) |
| 409 | Konflikt: zajęty e-mail lub adres, aktywna subskrypcja, konflikt transakcji |
| 413 | Za duże body |
| 429 | Przekroczony limit żądań |
| 500 | Błąd serwera |
| 502 | Usługa zewnętrzna (Stripe) nie odpowiedziała poprawnie |

## 7.2 `routes/auth.js`: `/api/auth`

Trasy publiczne, bez `requireAuth`.

### `POST /api/auth/register` (limit: `registerLimiter`)

Treść: `{ name, surname, email, password }`.

1. Sprawdza, czy wszystkie pola są tekstem i po obcięciu spacji nie są puste.
2. Sprawdza długości zgodne z kolumnami bazy: imię i nazwisko do 100 znaków, e-mail do 255.
3. Sprawdza format e-maila (`EMAIL_REGEX`) i długość hasła (co najmniej 8 znaków, najwyżej 72 bajty).
4. Jeśli użytkownik z tym e-mailem istnieje, odpowiada 409.
5. Haszuje hasło (`bcrypt.hash`, 12 rund) i tworzy użytkownika.
6. Od razu go loguje: `startSession(req, newUser.id, true)`, zawsze z zapamiętaniem.
7. Odpowiada 201: `{ message, user: { id, name, email } }`.

W bloku `catch` obsłużony jest błąd `P2002`. Dwie rejestracje tym samym e-mailem w tej samej chwili mogą obie przejść sprawdzenie z punktu 4, ale unikalny indeks w bazie odrzuci drugą. Dzięki temu taki rzadki przypadek też kończy się poprawnym 409.

### `POST /api/auth/login` (limit: `loginLimiter`)

Treść: `{ email, password, rememberMe }`.

```js
if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
    return res.status(401).json({ error: 'Nieprawidłowy email lub hasło.' });
}

const user = await prisma.users.findUnique({
    where: { email: normalizeEmail(email) }
});

const isPasswordValid = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);

if (!user || !isPasswordValid) {
    return res.status(401).json({ error: 'Nieprawidłowy email lub hasło.' });
}

await startSession(req, user.id, rememberMe === true);
```

- **Ten sam komunikat** dla nieistniejącego e-maila i złego hasła, żeby nie zdradzać, które konta istnieją.
- **`DUMMY_HASH` i ataki czasowe.** `bcrypt.compare` trwa zauważalną chwilę. Gdyby dla nieistniejącego e-maila serwer odpowiadał od razu, a dla istniejącego po porównaniu hasła, różnicę czasu odpowiedzi dałoby się zmierzyć i w ten sposób sprawdzać, czy dany e-mail ma konto. Porównanie z fałszywym skrótem sprawia, że oba przypadki trwają podobnie.
- **`rememberMe === true`**: tylko prawdziwa wartość logiczna włącza zapamiętanie, a nie np. tekst `"false"`.

Ograniczenie: rejestracja odpowiada „taki użytkownik już istnieje”, więc istnienie konta da się sprawdzić tą drogą. To typowy kompromis na rzecz wygody użytkownika, a próby ogranicza `registerLimiter`.

### `GET /api/auth/me`

Odpowiada na pytanie „kto jest zalogowany”. Wywołuje go frontend przy każdym uruchomieniu aplikacji (rozdz. [9.5](#95-logowanie-po-stronie-frontendu)).

- Brak `userId` w sesji daje 401.
- Jeśli użytkownika nie ma już w bazie (np. konto usunięto), niszczy sesję, kasuje ciasteczko i odpowiada 401.
- W przeciwnym razie zwraca `{ user: { id, name, email } }`.

### `POST /api/auth/logout`

Usuwa sesję z bazy (`req.session.destroy`), kasuje ciasteczko `connect.sid` i odpowiada komunikatem.

## 7.3 `routes/account.js`: `/api/account`

Cały router jest chroniony przez `requireAuth`.

### `GET /api/account`: dane do panelu konta

```js
const { plan, limit, subscription } = await getCurrentPlan(userId);

const [published, total] = await Promise.all([
    prisma.pages.count({ where: { user_id: userId, status: true } }),
    prisma.pages.count({ where: { user_id: userId } })
]);
```

Zwraca jednym żądaniem wszystko, czego potrzebuje panel:

```json
{
  "user": { "id": 5, "name": "Jan", "surname": "Kowalski", "email": "jan@x.pl", "created_at": "..." },
  "plan": { "id": 2, "name": "basic", "price_cents": 900, "max_active_pages": 1 },
  "subscription": { "status": "active", "current_period_end": "...", "cancel_at": null, "scheduled": null },
  "usage": { "published": 1, "publishedLimit": 1, "drafts": 2, "draftLimit": 5 }
}
```

`Promise.all` wykonuje dwa liczenia równolegle zamiast jedno po drugim.

### `PATCH /api/account/profile`

Zmiana imienia i nazwiska. Walidacja jak przy rejestracji. Zwraca `{ message, user }`.

### `PATCH /api/account/email`

Treść: `{ newEmail, currentPassword }`.

1. Sprawdza obecne hasło (`verifyCurrentPassword`). Złe hasło daje 401.
2. Sprawdza format nowego e-maila i czy różni się od obecnego.
3. Zapisuje. Jeśli adres zajmuje ktoś inny, unikalny indeks zgłasza `P2002` i odpowiedź to 409.

Ograniczenie: nowy adres nie jest potwierdzany wiadomością e-mail.

### `PATCH /api/account/password`

Treść: `{ currentPassword, newPassword }`.

```js
const rememberMe = typeof req.session.cookie.maxAge === 'number';
await destroyUserSessions(user.id, req.sessionID);
await startSession(req, user.id, rememberMe);
```

1. Sprawdza obecne hasło i poprawność nowego.
2. Nowe hasło musi się różnić od obecnego (porównanie `bcrypt.compare` ze starym skrótem).
3. Zapisuje nowy skrót.
4. **Wylogowuje inne urządzenia**: usuwa wszystkie sesje użytkownika oprócz bieżącej. Jeśli ktoś znał stare hasło i był zalogowany, traci dostęp.
5. Bieżącą sesję tworzy na nowo z nowym identyfikatorem. Czy była „zapamiętana”, odczytuje z ciasteczka: sesja zapamiętana ma `maxAge` jako liczbę, a niezapamiętana nie.

### `DELETE /api/account`

Treść: `{ password }`.

```js
try {
    await cancelSubscriptions(user.id);
} catch (error) {
    return res.status(502).json({ error: 'Nie udało się anulować subskrypcji. Spróbuj ponownie za chwilę.' });
}
await prisma.$transaction([
    prisma.pages.deleteMany({ where: { user_id: user.id } }),
    prisma.subscriptions.deleteMany({ where: { user_id: user.id } }),
    prisma.users.delete({ where: { id: user.id } })
]);
await removePrefix(userPrefix(user.id))
    .catch((err) => console.error('Błąd usuwania plików konta:', err));
await destroyUserSessions(user.id);
```

Kolejność kroków jest przemyślana:

1. **Najpierw Stripe.** Anuluje aktywne subskrypcje. Jeśli Stripe nie odpowiada, nic nie jest usuwane i użytkownik dostaje 502. Inaczej mogłaby powstać sytuacja, w której konta już nie ma, a Stripe dalej pobiera opłaty.
2. **Potem baza w jednej transakcji.** Strony, subskrypcje i użytkownik są usuwane razem albo wcale.
3. **Potem pliki w R2.** Usuwany jest cały katalog `users/{id}/`. Błąd jest tylko zapisywany w logach, bo konto i tak już nie istnieje, a pozostałe pliki nie mają właściciela.
4. **Na końcu sesje.** Usuwane są wszystkie sesje użytkownika, w tym bieżąca, i kasowane jest ciasteczko.

Klient w Stripe (`cus_...`) zostaje, bo zawiera historię płatności i faktur.

## 7.4 `routes/pages.js`: `/api/pages`

Najważniejszy router aplikacji. Chroniony przez `requireAuth`.

### Stałe i funkcje pomocnicze

```js
const TITLE_MAX = 100;
const CONTENT_MAX_BYTES = 100 * 1024;

const EDITOR_FIELDS = {
    id: true, title: true, slug: true, status: true, content: true,
    created_at: true, updated_at: true,
    templates: { select: { component_key: true, name: true } }
};

const PUBLISHED_FIELDS = { id: true, slug: true, status: true, published_at: true };
```

- `EDITOR_FIELDS` to lista kolumn potrzebnych edytorowi, razem z kluczem szablonu z tabeli `templates`. Opcja `select` sprawia, że Prisma pobiera tylko te kolumny, a nie np. ciężki `published_html`.
- `PUBLISHED_FIELDS`: to, co zwraca publikacja i wyłączenie publikacji.
- `isPlainObject(value)`: `true` dla zwykłego obiektu, `false` dla `null`, tablicy i wartości prostych.
- `titleError(title)`: tytuł musi być niepustym tekstem do 100 znaków.
- `contentError(content)`: treść musi być obiektem i po zamianie na JSON mieć najwyżej 100 KB.

### `GET /api/pages/my-projects`

Lista stron użytkownika do panelu konta, od ostatnio zmienionej. Każda strona ma: `id`, `title`, `slug`, `status`, daty, `pending_deletion_at` oraz nazwę i miniaturę szablonu.

### `POST /api/pages`: nowy szkic

Treść: `{ templateKey, title?, content? }`.

1. Szablon o kluczu `templateKey` musi istnieć w bazie i być aktywny.
2. Tytuł domyślnie to nazwa szablonu (gdy nie podano `title`). Tytuł i treść są walidowane.
3. **Limit szkiców:** jeśli użytkownik ma już 5 szkiców, odpowiedź to 403 z prośbą o usunięcie któregoś.
4. Tworzy stronę i zwraca 201 `{ page }` z polami `EDITOR_FIELDS`.

Tę trasę wywołuje edytor dopiero przy pierwszej zmianie w nowej stronie (rozdz. [11.5](#115-useautosavejs-automatyczny-zapis)).

### `GET /api/pages/:id`

Jedna strona do edytora. Szuka po `id` **i** `user_id`. Gdy nie znajdzie, odpowiada 404.

### `PATCH /api/pages/:id`: zapis (autozapis)

Treść: `{ title?, content? }`, przynajmniej jedno z nich.

```js
const page = await prisma.pages.update({
    where: { id: id, user_id: req.session.userId },
    data: data,
    select: { id: true, title: true, updated_at: true }
});
```

`update` z dodatkowym warunkiem `user_id` w `where` sprawdza własność i zapisuje w jednym zapytaniu. Jeśli strona nie istnieje albo jest cudza, Prisma zgłasza `P2025` i odpowiedź to 404. Zapis zmienia tylko `content` (szkic). Opublikowana wersja się nie zmienia.

### `DELETE /api/pages/:id`

```js
await prisma.pages.delete({
    where: { id: id, user_id: req.session.userId }
});
removePrefix(pagePrefix(req.session.userId, id))
    .catch((err) => console.error('Błąd usuwania plików strony:', err));
await enforcePlanLimits(req.session.userId);
```

1. Usuwa stronę (z kontrolą własności).
2. Usuwa jej zdjęcia z R2 (`users/{id}/pages/{pageId}/`). Bez `await`: odpowiedź nie czeka na R2, a ewentualny błąd trafia do logów.
3. Wywołuje `enforcePlanLimits`. Po usunięciu szkicu inny szkic mógł się zmieścić w limicie i wtedy traci datę usunięcia.

### `POST /api/pages/:id/publish`: publikacja

Treść: `{ slug }`. To serce aplikacji, a pełny przepływ jest w rozdziale [13.1](#131-publikacja-strony-i-ssr).

```js
const result = await prisma.$transaction(async (tx) => {
    const page = await tx.pages.findFirst({
        where: { id: id, user_id: userId },
        select: { status: true, title: true, content: true, templates: { select: { component_key: true } } }
    });
    if (!page) {
        return { status: 404, body: PAGE_NOT_FOUND };
    }

    if (!page.status) {
        const { limit } = await getCurrentPlan(userId, tx);
        const publishedCount = await tx.pages.count({ where: { user_id: userId, status: true } });
        if (publishedCount >= limit) {
            return {
                status: 403,
                body: { error: 'Twój plan nie pozwala opublikować kolejnej strony.', code: 'PLAN_LIMIT' }
            };
        }
    }

    const html = renderPublishedPage({
        templateKey: page.templates.component_key,
        content: page.content,
        title: page.title
    });

    const updated = await tx.pages.update({
        where: { id: id },
        data: {
            slug: slug,
            status: true,
            published_content: page.content,
            published_html: html,
            published_at: new Date()
        },
        select: PUBLISHED_FIELDS
    });
    return { status: 200, body: { page: updated } };
}, { isolationLevel: 'Serializable' });
```

1. Adres jest normalizowany i sprawdzany (`slugError`) jeszcze przed transakcją.
2. W transakcji `Serializable` pobierana jest strona z kontrolą własności.
3. **Limit planu sprawdzany jest tylko przy pierwszej publikacji** (`!page.status`). Aktualizacja już opublikowanej strony nie zajmuje nowego miejsca. Odpowiedź 403 ma dodatkowe pole `code: 'PLAN_LIMIT'`, po którym frontend pokazuje link do planów.
4. **Renderowanie:** `renderPublishedPage` zamienia treść na pełny dokument HTML za pomocą paczki SSR (rozdz. [7.10](#710-backendsrcrenderjs-wywołanie-paczki-ssr)).
5. **Zapis:** adres, status, kopia treści, HTML i data publikacji.
6. Funkcja transakcji zwraca obiekt `{ status, body }`, a trasa wysyła go po zakończeniu transakcji. Dzięki temu odpowiedź jest wysyłana dopiero po zatwierdzeniu zmian w bazie.

Obsługa błędów: `P2002` oznacza, że adres zajęła inna strona (unikalny indeks), więc odpowiedź to 409. `P2034` oznacza konflikt równoległych transakcji, więc 409 z prośbą o ponowienie.

Uwagi:

- Przy aktualizacji można zmienić adres strony. Stary adres się wtedy zwalnia.
- Ponowna publikacja („Aktualizuj”) ustawia `published_at` na bieżącą chwilę, więc przy obniżeniu planu taka strona jest traktowana jako opublikowana najpóźniej.

### `POST /api/pages/:id/unpublish`

1. Jeśli użytkownik ma już 5 szkiców, odpowiada 403: wyłączenie strony zrobiłoby z niej szósty szkic.
2. Ustawia `status = false` i czyści `published_content`, `published_html`, `published_at`. Adres (`slug`) zostaje przy stronie.

## 7.5 `routes/slugs.js`: `GET /api/slugs/check`

Parametry: `?slug=...&pageId=...`. Okno publikacji wywołuje tę trasę podczas wpisywania adresu (rozdz. [11.11](#1111-publishmodaljsx-okno-publikacji)).

```js
const error = slugError(slug);
if (error) {
    return res.json({ available: false, message: error });
}

const owner = await prisma.pages.findFirst({
    where: { slug: slug },
    select: { id: true }
});

if (owner && owner.id !== pageId) {
    return res.json({ available: false, message: 'Ten adres jest już zajęty.' });
}

res.json({ available: true, message: null });
```

- Niepoprawny format to odpowiedź 200 z `available: false`, a nie błąd 400, bo trasa odpowiada na pytanie, a nie przyjmuje danych do zapisu.
- `pageId` pozwala stronie „posiadać” swój adres. Przy aktualizacji opublikowanej strony jej własny adres jest pokazywany jako dostępny.
- To sprawdzenie ma charakter informacyjny. Między sprawdzeniem a publikacją ktoś inny może zająć adres. Prawdziwą gwarancją unikalności jest indeks w bazie, który przy publikacji zgłosi `P2002`.

## 7.6 `routes/templates.js` i `routes/plans.js`

Obie trasy są publiczne, bo galerię i cennik może oglądać każdy.

- **`GET /api/templates`** zwraca aktywne szablony (`is_active = true`) posortowane po `id`, z polami `id`, `name`, `category`, `component_key`, `thumbnail_url`.
- **`GET /api/plans`** zwraca wszystkie plany od najtańszego, przepuszczone przez `publicPlan` (bez `stripe_price_id`).

## 7.7 `routes/uploads.js`: `POST /api/uploads/presign`

Treść: `{ pageId, contentType }`. Limit: `uploadLimiter`.

1. `contentType` musi być jednym z `image/webp`, `image/jpeg`, `image/png`. W przeciwnym razie odpowiedź to 400.
2. Strona `pageId` musi należeć do użytkownika (404, jeśli nie).
3. Zwraca `{ uploadUrl, publicUrl }` z funkcji `createUploadUrl` (rozdz. [7.8](#78-backendsrcstoragejs-pliki-w-cloudflare-r2)): podpisany adres do wysłania pliku i adres, pod którym plik będzie widoczny.

Zdjęcie zawsze należy do konkretnej strony, bo plik trafia do katalogu tej strony. Dlatego edytor przed pierwszym uploadem musi mieć już zapisany szkic (`ensurePageId`, rozdz. [11.6](#116-editorcontextjs-ensurepageid-dla-pól-zdjęć)).

## 7.8 `backend/src/storage.js`: pliki w Cloudflare R2

R2 to magazyn plików (object storage) Cloudflare, zgodny z API Amazon S3. Dlatego używamy oficjalnej biblioteki AWS SDK dla S3. Pliki („obiekty”) leżą w „buckecie” i mają klucze podobne do ścieżek, np. `users/5/pages/12/a1b2c3d4e5f6a7b8c9d0e1f2.webp`.

### Klient

```js
const s3 = new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT,
    forcePathStyle: true,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    },
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED'
});
```

- `region: 'auto'`: R2 nie ma regionów jak AWS i wymaga wartości `auto`.
- `endpoint`: adres API R2 konta zamiast adresu Amazona.
- `forcePathStyle`: nazwa bucketu jest w ścieżce adresu (`endpoint/bucket/klucz`), a nie w subdomenie.
- `requestChecksumCalculation` / `responseChecksumValidation: 'WHEN_REQUIRED'`: nowsze wersje AWS SDK (od 2025 r.) domyślnie dodają do żądań sumy kontrolne CRC32. R2 nie obsługuje ich w pełni, a przy podpisanym adresie przeglądarka musiałaby wysłać dokładnie tę samą sumę. Dlatego sumy są liczone tylko tam, gdzie są wymagane (takie ustawienie zaleca dokumentacja Cloudflare).

### Funkcje

```js
function userPrefix(userId) {
    return `users/${userId}/`;
}

function pagePrefix(userId, pageId) {
    return `${userPrefix(userId)}pages/${pageId}/`;
}
```

Struktura katalogów `users/{id}/pages/{id}/` pozwala jednym wywołaniem usunąć wszystkie pliki strony albo całego użytkownika.

```js
async function createUploadUrl(prefix, contentType) {
    const key = `${prefix}${crypto.randomBytes(12).toString('hex')}.${EXTENSIONS[contentType]}`;
    const command = new PutObjectCommand({ Bucket: BUCKET, Key: key, ContentType: contentType });
    const uploadUrl = await getSignedUrl(s3, command, {
        expiresIn: UPLOAD_URL_TTL,
        signableHeaders: new Set(['content-type'])
    });
    return { uploadUrl, publicUrl: `${process.env.R2_PUBLIC_URL}/${key}` };
}
```

1. **Nazwa pliku** to 24 losowe znaki szesnastkowe plus rozszerzenie odpowiadające typowi. Losowa nazwa nie koliduje z innymi plikami i nie da się jej zgadnąć. Nazwa pliku od użytkownika nie jest używana w ogóle, co eliminuje problemy ze znakami specjalnymi i próbami wyjścia poza katalog (`../`).
2. **Podpisany adres (presigned URL)** to zwykły adres R2 z dopisanym podpisem, utworzonym naszym tajnym kluczem. Podpis zezwala na dokładnie jedną operację: `PUT` tego klucza, przez 5 minut (`UPLOAD_URL_TTL = 5 * 60`).
3. **`signableHeaders: content-type`**: podpis obejmuje też nagłówek `Content-Type`. Przeglądarka musi wysłać plik z dokładnie tym typem, o który prosiła, więc nie da się np. wgrać pliku HTML udającego zdjęcie.
4. Zwracane są dwa adresy: `uploadUrl` (tymczasowy, do wysłania pliku) i `publicUrl` (stały, do wstawienia w treść strony).

> **Dlaczego tak?** Przeglądarka wysyła plik prosto do R2. Nasz serwer nie przyjmuje bajtów pliku, więc nie zużywa na to łącza ani pamięci i nie trzeba ustawiać limitów rozmiaru żądań. Klucze dostępu do R2 nigdy nie opuszczają serwera. Klient dostaje tylko jednorazowe, krótkotrwałe pozwolenie na jeden konkretny plik.

```js
async function removePrefix(prefix) {
    let continuationToken;
    do {
        const list = await s3.send(new ListObjectsV2Command({
            Bucket: BUCKET,
            Prefix: prefix,
            ContinuationToken: continuationToken
        }));
        for (const object of list.Contents ?? []) {
            await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: object.Key }));
        }
        continuationToken = list.NextContinuationToken;
    } while (continuationToken);
}
```

Usuwa wszystkie pliki z kluczem zaczynającym się od `prefix`. S3 zwraca listę w porcjach (do 1000 obiektów), a `NextContinuationToken` wskazuje, gdzie zacząć następną. Pętla `do...while` przechodzi przez wszystkie porcje. Każdy plik jest usuwany osobnym żądaniem. Przy dużej liczbie plików szybsze byłoby zbiorcze `DeleteObjects`.

## 7.9 `routes/site.js`: serwowanie opublikowanych stron

Ten router jest zarejestrowany jako ostatni (rozdz. [6.2](#62-backendsrcappjs-składanie-aplikacji)) i obsługuje wszystkie adresy, które nie są API.

### Nagłówek Content-Security-Policy

```js
const CONTENT_SECURITY_POLICY = [
    "default-src 'none'",
    "img-src https: data:",
    "style-src 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "base-uri 'none'",
    "form-action 'none'"
].join('; ');
```

CSP to nagłówek, w którym serwer mówi przeglądarce, skąd strona może ładować zasoby. Wszystko, czego nie wymieniono, jest blokowane.

| Dyrektywa | Znaczenie |
|---|---|
| `default-src 'none'` | Domyślnie nic nie wolno. W szczególności **żadnych skryptów**, ramek ani połączeń sieciowych z JavaScriptu |
| `img-src https: data:` | Obrazki z dowolnego adresu HTTPS (użytkownik może wkleić link do zdjęcia) i osadzone w HTML (`data:`) |
| `style-src 'unsafe-inline' https://fonts.googleapis.com` | Style wbudowane (CSS szablonu jest w znaczniku `<style>`, a kolory motywu w atrybutach `style`) i arkusz Google Fonts |
| `font-src https://fonts.gstatic.com` | Pliki czcionek Google |
| `base-uri 'none'` | Zakaz znacznika `<base>`, który mógłby przekierować wszystkie względne linki |
| `form-action 'none'` | Zakaz wysyłania formularzy |

Skutek: nawet gdyby do HTML strony trafił złośliwy kod, przeglądarka nie wykona żadnego skryptu. To druga warstwa ochrony przed XSS, po tym jak React escapuje wszystkie teksty (rozdz. [15](#15-bezpieczeństwo)).

### Trasa

```js
router.get('/:slug', async (req, res) => {
    try {
        const { slug } = req.params;
        if (!SLUG_REGEX.test(slug)) {
            return sendNotFound(res);
        }

        const page = await prisma.pages.findFirst({
            where: { slug: slug, status: true },
            select: { published_html: true }
        });
        if (!page?.published_html) {
            return sendNotFound(res);
        }

        res.set({
            'Cache-Control': 'public, max-age=60',
            'Content-Security-Policy': CONTENT_SECURITY_POLICY,
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'strict-origin-when-cross-origin'
        });
        res.type('html').send(page.published_html);
    } catch (error) {
        // ... prosta strona błędu 500
    }
});

router.use((req, res) => sendNotFound(res));
```

1. Adres o złym formacie od razu dostaje 404, bez zapytania do bazy.
2. Strona musi mieć ten adres i być opublikowana (`status: true`). Pobierana jest tylko kolumna z HTML.
3. Nagłówki:
   - `Cache-Control: public, max-age=60`: przeglądarki i pośrednicy mogą trzymać stronę w pamięci przez minutę. Po aktualizacji strony odwiedzający zobaczą zmianę najpóźniej po minucie, a przy dużym ruchu serwer nie generuje odpowiedzi za każdym razem.
   - `X-Content-Type-Options: nosniff`: przeglądarka nie zgaduje typu pliku, tylko używa podanego `text/html`.
   - `Referrer-Policy`: przy kliknięciu linku do innej domeny przekazywana jest tylko domena, a nie pełny adres.
4. `router.use(...)` na końcu odpowiada stroną 404 na wszystko inne, np. `/a/b` albo `POST /cos`.

Strona 404 (`NOT_FOUND_HTML`) to mały dokument HTML z wbudowanym stylem i linkiem powrotu na PageCraft. Jest tylko po polsku.

## 7.10 `backend/src/render.js`: wywołanie paczki SSR

```js
const BUNDLE_PATH = path.join(__dirname, '..', 'ssr', 'renderPage.cjs');

function renderPublishedPage({ templateKey, content, title }) {
    const { renderPage } = require(BUNDLE_PATH);
    return renderPage({ templateKey, content, title });
}
```

- Paczka `backend/ssr/renderPage.cjs` powstaje z kodu frontendu poleceniem `npm run build:ssr` (rozdz. [13.1](#131-publikacja-strony-i-ssr)).
- `require` jest **wewnątrz funkcji**, a nie na początku pliku. Serwer może więc wystartować, nawet gdy paczki jeszcze nie ma. Nie zadziała wtedy tylko publikacja.
- Node zapamiętuje wczytane moduły, więc plik jest czytany z dysku tylko przy pierwszej publikacji. Po przebudowaniu paczki trzeba zrestartować serwer, żeby wczytał nową wersję. W Dockerze dzieje się to samo, bo każde wdrożenie buduje nowy obraz z nową paczką.

# 8. Backend: płatności i zadania okresowe

Ten rozdział opisuje pliki związane ze Stripe i zadaniami uruchamianymi co godzinę. Na końcu jest spis wszystkich endpointów API. Pełny przepływ płatności z perspektywy użytkownika jest w rozdziale [13.2](#132-płatności-od-początku-do-końca).

## 8.1 Podstawowe pojęcia Stripe

| Obiekt Stripe | Co to jest | U nas |
|---|---|---|
| **Customer** (`cus_...`) | Klient: e-mail, karty, historia płatności | Jeden na użytkownika, `users.stripe_customer_id` |
| **Product / Price** (`price_...`) | Produkt i jego cena (kwota, waluta, okres) | Ceny planów Basic i Pro (`plans.stripe_price_id`). Tworzone ręcznie w panelu Stripe |
| **Subscription** (`sub_...`) | Subskrypcja: klient płaci co miesiąc za pozycje | `subscriptions.provider_subscription_id` |
| **Subscription Item** | Pozycja subskrypcji: cena i ilość | Jedna pozycja: plan (ilość 1) |
| **Checkout Session** | Strona płatności hostowana przez Stripe | Pierwszy zakup planu |
| **Billing Portal** | Panel klienta hostowany przez Stripe | Anulowanie, wznowienie, zmiana karty, faktury |
| **Subscription Schedule** | Harmonogram zmian subskrypcji w czasie | Obniżenie planu od następnego okresu |
| **Invoice** | Faktura | Stripe wystawia je sam. Przy zmianie planu dopłata trafia na fakturę od razu |
| **Webhook** | Powiadomienie HTTP od Stripe o zdarzeniu | `POST /api/billing/webhook` |

**Zasada nadrzędna: prawdziwy stan subskrypcji jest w Stripe.** Nasza tabela `subscriptions` to kopia, którą odświeża jedna funkcja: `syncCustomer`. Nie próbujemy odtwarzać stanu ze szczegółów pojedynczych zdarzeń. Po każdej zmianie pobieramy z Stripe aktualną listę subskrypcji klienta i nadpisujemy kopię.

## 8.2 `backend/src/stripe.js` i `backend/src/billing.js`

`stripe.js` tworzy jednego klienta API Stripe z kluczem `STRIPE_SECRET_KEY` i go eksportuje. Cała logika subskrypcji jest w `billing.js`.

### Funkcje pomocnicze

```js
function toDate(seconds) {
    return seconds ? new Date(seconds * 1000) : null;
}

function priceId(item) {
    return typeof item.price === 'string' ? item.price : item.price.id;
}

function readItems(items, plans) {
    const planItem = items.find((item) => plans.some((plan) => plan.stripe_price_id === priceId(item)));
    return {
        plan: planItem ? plans.find((p) => p.stripe_price_id === priceId(planItem)) : null,
        planItem
    };
}
```

- **`toDate`**: Stripe podaje czas w sekundach od 1970 roku, a `Date` w JavaScripcie oczekuje milisekund.
- **`priceId`**: w odpowiedziach Stripe pole `price` bywa samym identyfikatorem (tekst) albo pełnym obiektem. Funkcja zawsze zwraca identyfikator.
- **`readItems`** tłumaczy pozycje subskrypcji na nasze pojęcia. Szuka pozycji, której cena odpowiada któremuś z naszych planów. Zwraca plan (wiersz z naszej tabeli `plans`) i samą pozycję Stripe, bo z niej czyta się datę końca okresu. Działa zarówno dla pozycji subskrypcji, jak i dla pozycji fazy harmonogramu.
- **`scheduleId(sub)`**: identyfikator harmonogramu subskrypcji albo `null` (pole `schedule` też bywa tekstem albo obiektem).

### `getOrCreateCustomer(user)`

```js
const customer = await stripe.customers.create(
    {
        email: user.email,
        name: `${user.name} ${user.surname}`,
        metadata: { userId: String(user.id) }
    },
    { idempotencyKey: `customer-${user.id}-${user.created_at.getTime()}` }
);
await prisma.users.update({
    where: { id: user.id },
    data: { stripe_customer_id: customer.id }
});
```

Jeśli użytkownik ma już klienta w Stripe, zwraca jego identyfikator. W przeciwnym razie tworzy klienta i zapisuje identyfikator w bazie.

**Klucz idempotencji** to identyfikator żądania. Jeśli Stripe dostanie drugie żądanie z tym samym kluczem (np. ponowienie po błędzie sieci albo podwójne kliknięcie „Kup”), zwróci wynik pierwszego zamiast tworzyć drugiego klienta. Stripe pamięta klucze przez 24 godziny i wiąże je z parametrami żądania. Wcześniej klucz miał postać `customer-{id}`. Ten sam numer użytkownika mógł jednak należeć do innego konta, np. w lokalnej bazie testowej i na produkcji albo po wyczyszczeniu bazy. Wtedy Stripe dostawał ten sam klucz z innym e-mailem i zwracał `idempotency_error`. Dopisanie daty utworzenia konta (`created_at` w milisekundach) sprawia, że klucz jest unikalny dla każdego konta. To była poprawka z PR #10.

### `syncCustomer(customerId)`: synchronizacja ze Stripe

Najważniejsza funkcja płatności.

```js
async function syncCustomer(customerId) {
    const user = await prisma.users.findUnique({ where: { stripe_customer_id: customerId } });
    if (!user) {
        return;
    }

    const [plans, subscriptions] = await Promise.all([
        prisma.plans.findMany({ where: { stripe_price_id: { not: null } } }),
        stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 20 })
    ]);

    for (const sub of subscriptions.data) {
        const { plan, planItem } = readItems(sub.items.data, plans);
        if (!plan) {
            continue;
        }
        const periodEnd = toDate(planItem.current_period_end);

        const data = {
            user_id: user.id,
            plan_id: plan.id,
            status: sub.status,
            current_period_end: periodEnd,
            cancel_at: sub.cancel_at ? toDate(sub.cancel_at) : sub.cancel_at_period_end ? periodEnd : null,
            ...(await readScheduled(sub, planItem.current_period_end, plans))
        };

        await prisma.subscriptions.upsert({
            where: { provider_subscription_id: sub.id },
            create: { ...data, provider_subscription_id: sub.id, created_at: toDate(sub.created) },
            update: data
        });
    }

    await enforcePlanLimits(user.id);
}
```

1. Znajduje użytkownika po identyfikatorze klienta Stripe. Nieznany klient (np. utworzony ręcznie w panelu) jest ignorowany.
2. Równolegle pobiera nasze płatne plany i **wszystkie** subskrypcje klienta ze Stripe, także anulowane (`status: 'all'`).
3. Dla każdej subskrypcji, która zawiera któryś z naszych planów:
   - **`current_period_end`** czyta z pozycji planu, a nie z samej subskrypcji. W nowszych wersjach API Stripe okres rozliczeniowy jest polem pozycji subskrypcji.
   - **`cancel_at`**: subskrypcja może mieć ustawioną konkretną datę końca albo flagę „zakończ z końcem okresu” (`cancel_at_period_end`). W obu przypadkach zapisujemy datę końca.
   - **Zaplanowana zmiana** jest odczytywana z harmonogramu (`readScheduled`, niżej).
   - **`upsert`** („update or insert”): jeśli wiersz z tym `provider_subscription_id` istnieje, jest aktualizowany, a jeśli nie, tworzony. Data utworzenia jest brana ze Stripe, żeby kolejność subskrypcji była zgodna z rzeczywistością.
4. Po aktualizacji kopii wywołuje `enforcePlanLimits` (rozdz. [6.12](#612-backendsrcutilslimitsjs-egzekwowanie-limitów)), bo plan mógł się zmienić. Skutki (strony z powrotem w szkicach, data usunięcia szkiców) użytkownik zobaczy w panelu konta.

Funkcja jest **idempotentna**: wywołana wiele razy z rzędu daje ten sam wynik. Dlatego można ją bezpiecznie wywoływać z wielu miejsc:

- z webhooka po każdym zdarzeniu Stripe (rozdz. [8.4](#84-routeswebhookjs-powiadomienia-od-stripe)),
- po powrocie użytkownika ze Stripe (`POST /api/billing/sync`),
- zaraz po zmianie planu w `PUT /api/billing/subscription` i `DELETE /api/billing/scheduled-change`,
- z zadania okresowego dla subskrypcji, które powinny się już odnowić (rozdz. [8.5](#85-backendsrcjobsjs-zadania-co-godzinę)).

### `readScheduled(sub, periodEnd, plans)`

Jeśli subskrypcja jest aktywna i ma harmonogram, pobiera go ze Stripe i szuka fazy, która zaczyna się w chwili końca bieżącego okresu albo później. To jest zaplanowana zmiana. Zwraca `scheduled_plan_id` i `scheduled_at`, a jeśli zmiany nie ma, dwie wartości `null`.

### `scheduleChange(sub, items)`: zaplanowanie obniżenia

```js
async function scheduleChange(sub, items) {
    const id = scheduleId(sub);
    const schedule = id
        ? await stripe.subscriptionSchedules.retrieve(id)
        : await stripe.subscriptionSchedules.create({ from_subscription: sub.id });

    const now = Math.floor(Date.now() / 1000);
    const current = schedule.phases.find((phase) => phase.start_date <= now && phase.end_date > now);

    await stripe.subscriptionSchedules.update(schedule.id, {
        end_behavior: 'release',
        phases: [
            {
                items: current.items.map((item) => ({ price: priceId(item), quantity: item.quantity })),
                start_date: current.start_date,
                end_date: current.end_date
            },
            {
                items,
                duration: { interval: 'month', interval_count: 1 },
                proration_behavior: 'none'
            }
        ]
    });
}
```

1. Bierze istniejący harmonogram subskrypcji albo tworzy nowy z bieżącego stanu (`from_subscription`).
2. Znajduje bieżącą fazę, czyli tę, która trwa teraz.
3. Zapisuje dwie fazy:
   - **bieżącą bez zmian** (te same pozycje, te same daty), żeby do końca opłaconego okresu nic się nie zmieniło,
   - **następną z nowymi pozycjami** na jeden miesiąc, bez proporcjonalnych rozliczeń (`proration_behavior: 'none'`).
4. `end_behavior: 'release'`: po ostatniej fazie harmonogram „puszcza” subskrypcję, która dalej odnawia się normalnie z nowymi pozycjami.

### `releaseSchedule(sub)`

Odłącza harmonogram od subskrypcji (`subscriptionSchedules.release`). Subskrypcja zostaje z bieżącymi pozycjami, a przyszłe fazy przepadają. Służy do anulowania zaplanowanej zmiany oraz do usunięcia starego planu obniżenia przed natychmiastowym podwyższeniem (inaczej obniżenie wykonałoby się później i nadpisało podwyższenie).

### `cancelSubscriptions(userId)`

Natychmiast anuluje w Stripe wszystkie aktywne subskrypcje użytkownika. Błąd `resource_missing` (subskrypcji już nie ma w Stripe) jest ignorowany, a inne błędy są przekazywane dalej. Używana przy usuwaniu konta.

## 8.3 `routes/billing.js`: `/api/billing`

Router jest chroniony przez `requireAuth` (`router.use(requireAuth)`), więc każda trasa poniżej wymaga zalogowania.

**`findPaidPlan(name)`** zwraca plan o danej nazwie tylko wtedy, gdy ma `stripe_price_id`. Planu free nie da się więc „kupić”.

### `POST /api/billing/checkout`: pierwszy zakup

Treść: `{ plan: 'basic' | 'pro' }`.

```js
const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    client_reference_id: String(user.id),
    line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
    success_url: `${process.env.APP_URL}/account?tab=plan&checkout=success`,
    cancel_url: `${process.env.APP_URL}/account?tab=plan&checkout=cancel`
});

res.json({ url: session.url });
```

1. Jeśli użytkownik ma już aktywną subskrypcję, odpowiada 409. Zmiana planu odbywa się wtedy przez `PUT /subscription`.
2. Tworzy lub pobiera klienta Stripe (`getOrCreateCustomer`).
3. Tworzy sesję Checkout w trybie subskrypcji z jedną pozycją: ceną planu.
4. Zwraca adres strony płatności. Frontend przekierowuje na niego przeglądarkę.
5. Po płatności Stripe odsyła użytkownika na `success_url`, a po rezygnacji na `cancel_url`. Parametr `checkout` mówi frontendowi, jaki komunikat pokazać.

### `PUT /api/billing/subscription`: zmiana planu

Treść: `{ plan: 'basic' | 'pro' }`.

Najpierw walidacja i warunki:

- plan musi być płatny (400),
- użytkownik musi mieć aktywną subskrypcję (409, jeśli nie). Obecną subskrypcję pobiera razem z planem (`include: { plans: true }`), bo dalej potrzebny jest jej limit stron,
- subskrypcja nie może być w trakcie kończenia się (`cancel_at`). Najpierw trzeba ją wznowić w panelu Stripe (409),
- nowy plan musi być inny niż obecny (400 „To jest Twój obecny plan.”).

Decyzja zależy od **limitu stron**, a nie od ceny:

```js
const sub = await stripe.subscriptions.retrieve(current.provider_subscription_id);

if (plan.max_active_pages < current.plans.max_active_pages) {
    await scheduleChange(sub, [{ price: plan.stripe_price_id, quantity: 1 }]);
    await syncCustomer(user.stripe_customer_id);
    return res.json({ message: 'Zmiana wejdzie od następnego okresu rozliczeniowego.', scheduled: true });
}
```

**Obniżenie (mniej stron, czyli Pro → Basic):** zmiana jest planowana na początek następnego okresu. Użytkownik zapłacił za bieżący miesiąc, więc do jego końca zachowuje wszystkie strony.

**Podwyższenie (Basic → Pro):** zmiana działa od razu.

```js
await releaseSchedule(sub);
const updated = await stripe.subscriptions.update(sub.id, {
    items: [{ id: sub.items.data[0].id, price: plan.stripe_price_id }],
    proration_behavior: 'always_invoice',
    payment_behavior: 'pending_if_incomplete',
    expand: ['latest_invoice']
});
await syncCustomer(user.stripe_customer_id);

if (updated.pending_update) {
    return res.status(402).json({
        error: 'Bank wymaga potwierdzenia płatności. Zmiana wejdzie po jej opłaceniu.',
        invoiceUrl: updated.latest_invoice?.hosted_invoice_url ?? null
    });
}
```

1. Usuwa ewentualne zaplanowane obniżenie, żeby nie nadpisało podwyższenia za miesiąc.
2. W jedynej pozycji subskrypcji (`sub.items.data[0]`) podmienia cenę: podaje `id` istniejącej pozycji i nowe `price`. Gdyby podać samo `price` bez `id`, Stripe dodałby drugą pozycję i klient płaciłby za dwa plany.
3. **`proration_behavior: 'always_invoice'`**: Stripe od razu wystawia fakturę na proporcjonalną dopłatę za resztę okresu (np. przejście z Basic na Pro w połowie miesiąca kosztuje około połowy różnicy) i pobiera ją z karty.
4. **`payment_behavior: 'pending_if_incomplete'`**: zmiana zostaje zastosowana tylko wtedy, gdy płatność się uda. Jeśli bank wymaga dodatkowego potwierdzenia (3-D Secure), zmiana czeka w polu `pending_update`.
5. W takim przypadku odpowiedź to **402** z adresem faktury (`hosted_invoice_url`), na której użytkownik może potwierdzić płatność. Po opłaceniu Stripe stosuje zmianę i wysyła webhook.

> **Dlaczego tak?** Liczy się to, co użytkownik dostaje, czyli liczba stron. Zabranie stron w środku opłaconego okresu byłoby nieuczciwe i wymagałoby od razu wyłączania stron, więc obniżenie czeka do końca okresu. Podwyższenie daje wartość od razu, więc dopłata jest pobierana od razu.

### `DELETE /api/billing/scheduled-change`

Anuluje zaplanowane obniżenie: odłącza harmonogram (`releaseSchedule`) i synchronizuje. Jeśli nic nie zaplanowano, odpowiada 409.

### `POST /api/billing/portal`

Tworzy sesję panelu klienta Stripe z adresem powrotu `/account?tab=plan&portal=return` i zwraca jego adres. W panelu (skonfigurowanym w ustawieniach Stripe) użytkownik może anulować lub wznowić subskrypcję, zmienić kartę i pobrać faktury. Wymaga istniejącego klienta Stripe (409, jeśli użytkownik nigdy nie płacił).

### `POST /api/billing/sync`

Synchronizuje subskrypcje zalogowanego użytkownika. Frontend wywołuje ją po powrocie ze Stripe, żeby od razu pokazać nowy plan, nawet jeśli webhook jeszcze nie dotarł.

## 8.4 `routes/webhook.js`: powiadomienia od Stripe

```js
async function stripeWebhook(req, res) {
    let event;
    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            req.headers['stripe-signature'],
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch {
        return res.status(400).json({ error: 'Nieprawidłowy podpis.' });
    }

    const customerId = event.data.object.customer;
    if (SYNC_EVENTS.has(event.type) && typeof customerId === 'string') {
        try {
            await syncCustomer(customerId);
        } catch (error) {
            console.error('Błąd obsługi webhooka Stripe:', error);
            return res.status(500).json({ error: 'Wystąpił błąd serwera.' });
        }
    }

    res.json({ received: true });
}
```

1. **Weryfikacja podpisu.** Stripe podpisuje każde powiadomienie sekretem znanym tylko nam i Stripe. `constructEvent` liczy podpis z surowej treści (`req.body` to tu Buffer, rozdz. [6.2](#62-backendsrcappjs-składanie-aplikacji)) i porównuje z nagłówkiem `stripe-signature`. Sprawdza też znacznik czasu, co chroni przed ponownym wysłaniem starego powiadomienia. Bez tej weryfikacji każdy mógłby wysłać fałszywe „płatność udana”.
2. Jeśli zdarzenie dotyczy subskrypcji klienta, wywołuje `syncCustomer`.
3. **Kody odpowiedzi mają znaczenie dla Stripe.** Odpowiedź 2xx oznacza „odebrano” i kończy temat. Przy 500 Stripe ponawia wysyłkę przez kilka dni, coraz rzadziej. Dlatego zdarzenia, których nie obsługujemy, też dostają 200, a błąd synchronizacji daje 500, żeby spróbować ponownie później.

Obsługiwane zdarzenia (`SYNC_EVENTS`):

| Zdarzenie | Kiedy |
|---|---|
| `checkout.session.completed` | Zakończono zakup w Checkout |
| `customer.subscription.created` / `updated` / `deleted` / `paused` / `resumed` | Każda zmiana subskrypcji: odnowienie, zmiana planu, anulowanie w panelu, koniec subskrypcji |
| `invoice.paid` / `invoice.payment_failed` | Udana albo nieudana płatność, np. przy odnowieniu |
| `subscription_schedule.updated` / `released` / `canceled` / `completed` | Zmiany harmonogramu, np. wejście w życie zaplanowanego obniżenia |

> **Dlaczego tak?** Webhook jest „cienki”: nie analizuje treści zdarzenia, tylko uruchamia pełną synchronizację klienta. Kolejność zdarzeń nie ma wtedy znaczenia (Stripe nie gwarantuje kolejności), a zdarzenia zdublowane są nieszkodliwe, bo synchronizacja jest idempotentna. Kod jest dużo prostszy niż osobna obsługa każdego typu zdarzenia.

## 8.5 `backend/src/jobs.js`: zadania co godzinę

```js
async function resyncStaleSubscriptions() {
    const stale = await prisma.subscriptions.findMany({
        where: {
            status: { in: ACTIVE_STATUSES },
            current_period_end: { lt: new Date(Date.now() - ONE_HOUR) }
        },
        select: { users: { select: { stripe_customer_id: true } } }
    });
    const customers = new Set(stale.map((sub) => sub.users.stripe_customer_id).filter(Boolean));
    for (const customerId of customers) {
        await syncCustomer(customerId);
    }
}
```

**`resyncStaleSubscriptions`** to siatka bezpieczeństwa na zgubione webhooki. Aktywna subskrypcja, której okres skończył się ponad godzinę temu, powinna już mieć nową datę (odnowienie) albo inny status (nieudana płatność). Jeśli kopia w bazie tego nie pokazuje, znaczy to, że webhook nie dotarł, więc zadanie synchronizuje takich klientów. `Set` usuwa duplikaty, gdy klient ma kilka takich subskrypcji.

```js
async function deleteExpiredPages() {
    const now = new Date();
    const expired = await prisma.pages.findMany({
        where: { pending_deletion_at: { lte: now } },
        select: { id: true, user_id: true }
    });
    for (const page of expired) {
        const { count } = await prisma.pages.deleteMany({
            where: { id: page.id, pending_deletion_at: { lte: now } }
        });
        if (count > 0) {
            removePrefix(pagePrefix(page.user_id, page.id))
                .catch((err) => console.error('Błąd usuwania plików strony:', err));
        }
    }
}
```

**`deleteExpiredPages`** usuwa szkice, którym minął termin z `enforcePlanLimits`. Warunek terminu jest powtórzony w `deleteMany`. Jeśli w międzyczasie użytkownik zrobił miejsce i szkic stracił datę, `count` wynosi 0 i nic nie jest usuwane. Pliki usuwanej strony są kasowane z R2.

```js
async function runJobs() {
    try {
        await resyncStaleSubscriptions();
        await deleteExpiredPages();
    } catch (error) {
        console.error('Błąd zadań okresowych:', error);
    }
}

function startJobs() {
    runJobs();
    setInterval(runJobs, ONE_HOUR);
}
```

Zadania uruchamiają się raz przy starcie serwera, a potem co godzinę. Błąd jest zapisywany w logach i nie wyłącza serwera. Licznik działa w procesie Node: przy kilku instancjach serwera zadania wykonywałyby się w każdej, a przy jednej to wystarcza.

## 8.6 Spis wszystkich endpointów

„Logowanie” oznacza, że trasa wymaga sesji (`requireAuth`).

| Metoda i adres | Logowanie | Limit | Wejście | Wynik |
|---|---|---|---|---|
| `POST /api/auth/register` | nie | `registerLimiter` | `name, surname, email, password` | 201 `{ message, user }` + sesja |
| `POST /api/auth/login` | nie | `loginLimiter` | `email, password, rememberMe` | `{ message, user }` + sesja |
| `GET /api/auth/me` | nie (sprawdza sesję) | – | – | `{ user }` albo 401 |
| `POST /api/auth/logout` | nie | – | – | `{ message }`, usunięta sesja |
| `GET /api/account` | tak | – | – | `{ user, plan, subscription, usage }` |
| `PATCH /api/account/profile` | tak | – | `name, surname` | `{ message, user }` |
| `PATCH /api/account/email` | tak | – | `newEmail, currentPassword` | `{ message, user }` |
| `PATCH /api/account/password` | tak | – | `currentPassword, newPassword` | `{ message }`, inne sesje usunięte |
| `DELETE /api/account` | tak | – | `password` | `{ message }`, konto usunięte |
| `GET /api/plans` | nie | – | – | lista planów |
| `GET /api/templates` | nie | – | – | lista aktywnych szablonów |
| `GET /api/pages/my-projects` | tak | – | – | lista stron użytkownika |
| `POST /api/pages` | tak | – | `templateKey, title?, content?` | 201 `{ page }` |
| `GET /api/pages/:id` | tak | – | – | `{ page }` |
| `PATCH /api/pages/:id` | tak | – | `title?, content?` | `{ page: { id, title, updated_at } }` |
| `DELETE /api/pages/:id` | tak | – | – | `{ message }` |
| `POST /api/pages/:id/publish` | tak | – | `slug` | `{ page: { id, slug, status, published_at } }` |
| `POST /api/pages/:id/unpublish` | tak | – | – | `{ page }` |
| `GET /api/slugs/check` | tak | – | `?slug=&pageId=` | `{ available, message }` |
| `POST /api/uploads/presign` | tak | `uploadLimiter` | `pageId, contentType` | `{ uploadUrl, publicUrl }` |
| `POST /api/billing/checkout` | tak | – | `plan` | `{ url }` strony płatności |
| `PUT /api/billing/subscription` | tak | – | `plan` | `{ message, scheduled? }` albo 402 `{ error, invoiceUrl }` |
| `DELETE /api/billing/scheduled-change` | tak | – | – | `{ message }` |
| `POST /api/billing/portal` | tak | – | – | `{ url }` panelu Stripe |
| `POST /api/billing/sync` | tak | – | – | `{ message }` |
| `POST /api/billing/webhook` | podpis Stripe | – | zdarzenie Stripe (surowe) | `{ received: true }` |
| `GET /{adres}` | nie | – | – | HTML opublikowanej strony albo 404 |

# 9. Frontend: fundamenty

Frontend to aplikacja React 19 budowana przez Vite. Używa modułów ES (`import` / `export`) i składni JSX, czyli HTML-a wewnątrz JavaScriptu. Ten rozdział opisuje fundamenty: konfigurację, routing, logowanie, komunikację z API, wspólny układ podstron, tłumaczenia i organizację stylów. Szablony, edytor oraz strony publiczne i panel konta mają osobne rozdziały.

## React w pigułce: pojęcia używane w kodzie

| Pojęcie | Co to jest |
|---|---|
| **Komponent** | Funkcja, która dostaje dane (`props`) i zwraca JSX, czyli opis fragmentu interfejsu. Przykład: `<PlanCard name="Pro" price="29 zł" />` |
| **`useState`** | Stan komponentu. Zmiana stanu (`setX(...)`) powoduje ponowne narysowanie komponentu |
| **`useEffect`** | Kod uruchamiany po narysowaniu komponentu, np. pobranie danych z API. Funkcja zwracana z efektu („cleanup”) sprząta po nim: anuluje timer, usuwa nasłuch zdarzeń |
| **`useLayoutEffect`** | Jak `useEffect`, ale uruchamiany przed pokazaniem zmian na ekranie. Używany do pomiarów elementów |
| **`useRef`** | Pudełko na wartość, która przetrwa ponowne rysowanie, a jej zmiana nie powoduje rysowania. Służy też do dostępu do elementu DOM (`ref={...}`) |
| **`useReducer`** | Stan zmieniany przez „akcje” w jednej funkcji (`reducer`). Wygodny przy złożonym stanie, jak treść strony w edytorze |
| **`useCallback` / `useMemo`** | Zapamiętują funkcję lub wartość między rysowaniami, żeby nie tworzyć jej na nowo i nie uruchamiać niepotrzebnie efektów |
| **Context** | Sposób przekazania danych głęboko w drzewo komponentów bez podawania ich przez każdy poziom, np. kto jest zalogowany |
| **Portal** (`createPortal`) | Rysuje komponent w innym miejscu DOM niż jego rodzic. W PageCraft rysuje szablon wewnątrz `<iframe>` podglądu |
| **`useSyncExternalStore`** | Podłącza komponent do danych trzymanych poza Reactem (zwykła zmienna w module). Gdy dane się zmienią, komponent rysuje się na nowo. Używa go moduł tłumaczeń |
| **`StrictMode`** | Tryb deweloperski, w którym React celowo uruchamia efekty dwa razy, żeby wykryć błędy w sprzątaniu. Na produkcji nie działa |

## 9.1 `vite.config.js` i `eslint.config.js`

```js
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  },
  ssr: {
    noExternal: true
  },
  build: isSsrBuild
    ? {
        outDir: '../../backend/ssr',
        emptyOutDir: true,
        copyPublicDir: false,
        rollupOptions: {
          input: 'src/ssr/renderPage.jsx',
          output: {
            format: 'cjs',
            entryFileNames: 'renderPage.cjs'
          }
        }
      }
    : {}
}))
```

- **`plugins: [react()]`** obsługuje JSX i szybkie odświeżanie komponentów w trybie deweloperskim.
- **`server.proxy`**: serwer deweloperski Vite przekazuje żądania `/api/...` do Express na porcie 3000. Przeglądarka widzi wszystko pod `localhost:5173`, więc ciasteczka działają bez CORS.
- **Konfiguracja jako funkcja**: `isSsrBuild` jest prawdą przy `vite build --ssr`. Wtedy budowanie wygląda inaczej:
  - punkt wejścia to `src/ssr/renderPage.jsx`, a nie `index.html`,
  - wynik trafia do `backend/ssr/renderPage.cjs` (`emptyOutDir: true` jest potrzebne, bo katalog jest poza projektem frontendu),
  - format `cjs` (CommonJS), bo backend używa `require`,
  - `copyPublicDir: false`: paczka nie potrzebuje plików z `public/`.
- **`ssr.noExternal: true`**: do paczki SSR są wkompilowane wszystkie zależności, w tym React i `react-dom/server`. Backend nie ma Reacta w swoich zależnościach i nie musi go mieć.

`eslint.config.js` włącza zalecane reguły JavaScriptu, reguły hooków Reacta (pilnują np. kompletnych tablic zależności `useEffect`) i regułę `react-refresh` (plik z komponentem powinien eksportować tylko komponenty). Jedyny zgłaszany błąd dotyczy `AuthContext.jsx`, który eksportuje komponent i hook. Nie wpływa to na działanie aplikacji, tylko na szybkie odświeżanie w trybie deweloperskim.

## 9.2 `index.html`

```html
<!doctype html>
<html lang="pl">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="PageCraft – jednostronicowe strony internetowe z gotowych szablonów." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono&family=Inter:wght@200..700&family=Onest:wght@400..700&family=Outfit:wght@300..600&display=swap" />
    <title>PageCraft</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- **`viewport`** sprawia, że na telefonie strona ma szerokość ekranu, a nie udaje szerokiego monitora. Bez tego zapytania `@media` w CSS nie działałyby na telefonach.
- **Czcionki interfejsu** pobierane z Google Fonts: Inter (tekst), Outfit (logo, liczby, nagłówki kart), DM Mono (małe etykiety) dla części publicznej oraz Onest dla edytora. `preconnect` wcześniej nawiązuje połączenie z serwerami czcionek, więc tekst szybciej dostaje właściwy krój. `display=swap` pokazuje tekst od razu czcionką zapasową i podmienia ją po pobraniu.
- **`<div id="root">`** to miejsce, w którym React narysuje aplikację. `<script type="module">` wskazuje plik startowy. Przy budowaniu Vite podmienia go na wynikowe pliki z `/assets/`.
- Atrybut `lang` elementu `<html>` zmienia potem moduł tłumaczeń (rozdz. [9.9](#99-dwujęzyczność-srclang)).

## 9.3 `src/main.jsx`: punkt startowy

```js
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

Importuje style globalne (`index.css`, rozdz. [9.10](#910-jak-zorganizowane-są-style)) i rysuje `App` w elemencie `#root`. `StrictMode` działa tylko w trybie deweloperskim (opis w tabeli na początku rozdziału).

## 9.4 `src/App.jsx`: trasy aplikacji

```jsx
export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<AppLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
                        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
                        <Route path="/templates" element={<TemplateGallery />} />
                        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
                    </Route>
                    <Route path="/editor/:id" element={<ProtectedRoute><EditorPage /></ProtectedRoute>} />
                    <Route path="/editor/new/:templateKey" element={<ProtectedRoute><EditorPage /></ProtectedRoute>} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
```

| Adres | Widok | Układ | Dostęp |
|---|---|---|---|
| `/` | `Home` (strona główna) | `AppLayout` (nawigacja + stopka) | każdy |
| `/login` | `AuthPage` w trybie logowania | `AppLayout` | każdy (zalogowany jest przekierowany dalej) |
| `/register` | `AuthPage` w trybie rejestracji | `AppLayout` | każdy (zalogowany jest przekierowany dalej) |
| `/templates` | `TemplateGallery` | `AppLayout` | każdy |
| `/account` | `Account` | `AppLayout` | zalogowani |
| `/editor/:id` | `EditorPage` dla istniejącej strony | pełny ekran | zalogowani |
| `/editor/new/:templateKey` | `EditorPage` dla nowej strony z szablonu | pełny ekran | zalogowani |

- **Trasa układu**: `<Route element={<AppLayout />}>` bez `path` oznacza, że trasy w środku są rysowane wewnątrz `AppLayout`, w miejscu `<Outlet />`.
- Edytor jest poza `AppLayout`, bo zajmuje cały ekran i ma własny pasek narzędzi.
- **`key="login"` i `key="register"`.** Obie trasy rysują ten sam komponent. Bez różnych `key` React przy przejściu z `/login` na `/register` użyłby tego samego egzemplarza i zachował stan formularza (wpisany e-mail, komunikat błędu). Inny `key` wymusza utworzenie komponentu od nowa, więc formularz startuje pusty.
- `AuthProvider` obejmuje całą aplikację, więc każdy komponent może sprawdzić, kto jest zalogowany.
- Wszystkie widoki są importowane zwyczajnie (`import Home from ...`), więc trafiają do jednej paczki JavaScript. Aplikacja jest mała (ok. 430 KB przed kompresją, 130 KB po), więc dzielenie jej na części nie dałoby odczuwalnego zysku.

> **Dlaczego tak?** Wersja biznesowa ładowała widoki leniwie (`lazy`) i pobierała je w tle. W pracy prostszy kod jest ważniejszy niż kilkadziesiąt kilobajtów przy pierwszym wejściu. Leniwe ładowanie można wymienić jako możliwą optymalizację.

## 9.5 Logowanie po stronie frontendu

### `src/context/AuthContext.jsx`

```js
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isAuthLoading, setIsAuthLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const response = await api.get('/auth/me');
                setUser(response.data.user);
            } catch {
                setUser(null);
            } finally {
                setIsAuthLoading(false);
            }
        };
        checkAuth();
    }, []);

    const login = (userData) => {
        setUser(userData);
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (err) {
            console.error('Logout failed', err);
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, isAuthLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
```

- Przy starcie aplikacji pyta backend `GET /api/auth/me`, czy sesja jest ważna. Frontend nie ma dostępu do ciasteczka (`httpOnly`), więc tylko tak może się tego dowiedzieć.
- `isAuthLoading` jest prawdą, dopóki odpowiedź nie przyjdzie. Chronione trasy czekają, żeby nie przekierować zalogowanego użytkownika na logowanie tylko dlatego, że odpowiedź jeszcze nie dotarła.
- `login(userData)` tylko zapisuje użytkownika w stanie. Samo żądanie logowania wysyła strona `AuthPage` (rozdz. [12.2](#122-srcpagesauthauthpagejsx-logowanie-i-rejestracja)), a po sukcesie wywołuje `login`. Panel konta też wywołuje `login` po zmianie imienia lub e-maila, żeby nawigacja pokazała nowe dane.
- `logout` wysyła żądanie wylogowania i czyści stan nawet wtedy, gdy żądanie się nie powiedzie.
- `useAuth()` to skrót: `const { user, logout } = useAuth()`.

### `src/assets/components/ProtectedRoute.jsx`

```js
export default function ProtectedRoute({ children }) {
    const { user, isAuthLoading } = useAuth();
    const location = useLocation();

    if (isAuthLoading) return null;

    if (!user) {
        const next = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/login?next=${next}`} replace />;
    }

    return children;
}
```

Niezalogowany użytkownik jest przekierowany na `/login` z parametrem `next`, czyli adresem, na który ma wrócić po zalogowaniu (np. `/login?next=%2Faccount`). `encodeURIComponent` koduje znaki specjalne, żeby `?` i `&` z oryginalnego adresu nie pomieszały się z parametrami strony logowania. `replace` podmienia wpis w historii przeglądarki, żeby przycisk „wstecz” nie wracał na chronioną stronę.

To tylko wygoda. **Prawdziwa ochrona jest na backendzie**: bez sesji API odpowiada 401 i żadnych danych nie da się pobrać.

### Powrót po zalogowaniu

Strona `AuthPage` (rozdz. [12.2](#122-srcpagesauthauthpagejsx-logowanie-i-rejestracja)) czyta parametr `next`. Po udanym logowaniu lub rejestracji przechodzi pod ten adres, a gdy go nie ma, na `/account` po zalogowaniu i `/templates` po rejestracji. Adres `next` przechodzi przez funkcję `safePath`:

```js
function safePath(path) {
    return path && path.startsWith('/') && !path.startsWith('//') ? path : null;
}
```

Akceptowane są tylko ścieżki wewnątrz aplikacji. Bez tego ktoś mógłby wysłać link `pg-craft.com/login?next=https://zla-strona.pl`, a po zalogowaniu użytkownik trafiłby na obcą stronę udającą PageCraft (atak **open redirect**). Zakaz `//` blokuje adresy typu `//zla-strona.pl`, które przeglądarka traktuje jak adres innej domeny.

## 9.6 Komunikacja z API

### `src/api/client.js`

```js
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 10000,
});
```

Jeden skonfigurowany egzemplarz axiosa dla całej aplikacji. Komponenty piszą `api.get('/pages/my-projects')` zamiast pełnego adresu.

- `baseURL: '/api'`: adres względny, więc żądania idą do tej samej domeny, z której załadowano aplikację.
- `withCredentials: true`: dołączaj ciasteczka. Przy tej samej domenie przeglądarka i tak by je dołączyła, ale ustawienie jest potrzebne, gdyby API było pod inną domeną.
- `timeout: 10000`: po 10 sekundach bez odpowiedzi żądanie kończy się błędem, zamiast wisieć w nieskończoność.

### `src/api/errors.js`

```js
import { t } from '../lang/lang';

export function getErrorMessage(err, fallback = t('errors.generic')) {
    if (err.response) {
        return err.response.data?.error || fallback;
    }
    if (err.request) {
        return t('errors.noResponse');
    }
    return fallback;
}
```

Zamienia błąd axiosa na komunikat dla użytkownika. Są trzy przypadki:

1. **Serwer odpowiedział błędem** (`err.response`): bierze pole `error` z odpowiedzi, czyli gotowy komunikat z backendu, np. „Ten adres jest już zajęty.”. Jeśli odpowiedź go nie ma, używa `fallback`.
2. **Serwer nie odpowiedział** (`err.request`, np. brak internetu albo przekroczony czas): komunikat „Serwer nie odpowiada…”.
3. **Inny błąd** (np. w kodzie przed wysłaniem): komunikat ogólny albo podany `fallback`.

Komunikaty backendu są zawsze po polsku, także gdy interfejs jest po angielsku (ograniczenie opisane w rozdz. [9.9](#99-dwujęzyczność-srclang)).

### `src/site.js`

```js
export const SITE_URL = import.meta.env.VITE_SITE_URL || window.location.origin;
export const SITE_HOST = new URL(SITE_URL).host;
```

`SITE_URL` to adres, pod którym działają opublikowane strony (lokalnie `http://localhost:3000`, na produkcji bieżąca domena). `SITE_HOST` to sama domena, wyświetlana np. jako `pg-craft.com/` przed polem adresu w oknie publikacji.

## 9.7 `src/assets/components/AppLayout.jsx`: nawigacja i stopka

`AppLayout` to wspólny układ strony głównej, logowania, galerii i panelu konta: nawigacja u góry, treść podstrony w środku (`<Outlet />`) i stopka na dole. W pliku są cztery komponenty.

```jsx
function Logo() {
    return (
        <Link to="/" className="logo">
            <img src="/logo.svg" alt="" />
            PageCraft
        </Link>
    );
}

function Navbar() {
    const { user, logout } = useAuth();
    const { t } = useLang();
    const navigate = useNavigate();

    async function handleLogout() {
        await logout();
        navigate('/');
    }

    return (
        <header className="navbar">
            <Logo />
            <nav className="navbar-links">
                <NavLink to="/templates">{t('nav.templates')}</NavLink>
                {user ? (
                    <>
                        <NavLink to="/account">{t('nav.myPages')}</NavLink>
                        <button type="button" className="link-button" onClick={handleLogout}>{t('nav.logOut')}</button>
                    </>
                ) : (
                    <>
                        <NavLink to="/login">{t('nav.logIn')}</NavLink>
                        <Link to="/register" className="btn btn-small">{t('nav.register')}</Link>
                    </>
                )}
                <LangButton />
            </nav>
        </header>
    );
}
```

- **`Logo`** to link do strony głównej z obrazkiem `public/logo.svg` (to samo logo, które było w pierwszej wersji projektu). `alt=""` oznacza obrazek ozdobny: czytnik ekranu przeczyta sam napis „PageCraft”.
- **`NavLink`** działa jak `Link`, ale gdy jego adres jest aktywny, dostaje klasę `active`. CSS podświetla wtedy link na biało.
- **Zawartość zależy od zalogowania**: gość widzi „Zaloguj się” i przycisk „Załóż konto”, a zalogowany „Moje strony” i „Wyloguj się”. Wylogowanie czeka na `logout()` i przenosi na stronę główną.
- `<>...</>` (fragment) grupuje elementy bez dodawania zbędnego `<div>`.
- **`LangButton`** przełącza język (rozdz. [9.9](#99-dwujęzyczność-srclang)).

```jsx
function Footer() {
    const { user } = useAuth();
    const { t } = useLang();

    return (
        <footer>
            <div className="footer">
                <div className="footer-left">
                    <Logo />
                    <p>{t('footer.text')}</p>
                </div>
                <div className="footer-links">
                    <Link to="/templates">{t('nav.templates')}</Link>
                    <Link to="/#pricing">{t('footer.pricing')}</Link>
                    <Link to={user ? '/account' : '/login'}>{user ? t('nav.myPages') : t('nav.logIn')}</Link>
                </div>
            </div>
            <div className="bottom">
                <span>© {new Date().getFullYear()} PageCraft</span>
                <span>{t('footer.made')}</span>
            </div>
        </footer>
    );
}
```

- Link **„Cennik”** prowadzi do `/#pricing`, czyli sekcji cennika na stronie głównej. Przewinięcie do sekcji obsługuje `Home.jsx` (rozdz. [12.1](#121-srcpageshomehomejsx-strona-główna-)), bo React Router sam nie przewija do kotwicy.
- Rok w stopce jest liczony przy rysowaniu (`new Date().getFullYear()`), więc nie trzeba go zmieniać co roku.

```jsx
export default function AppLayout() {
    return (
        <div className="layout">
            <Navbar />
            <main className="main">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
}
```

Klasa `layout` to kolumna flex na całą wysokość ekranu (`min-height: 100vh`), a `main` ma `flex: 1`. Dzięki temu stopka jest zawsze na dole, nawet gdy treść podstrony jest krótka (np. strona logowania). Nawigacja ma `position: sticky`, więc zostaje u góry przy przewijaniu, a półprzezroczyste tło z `backdrop-filter: blur` rozmywa treść pod spodem.

## 9.8 `src/assets/shared/fonts.js`: czcionki szablonów

```js
export const FONTS = [
    { name: 'Onest', stack: "'Onest', system-ui, sans-serif", query: 'Onest:wght@400;500;600;700' },
    { name: 'Instrument Serif', stack: "'Instrument Serif', Georgia, serif", query: 'Instrument+Serif:ital@0;1' },
    // ... razem 12 czcionek
];

export const GOOGLE_FONTS_URL =
    'https://fonts.googleapis.com/css2?' +
    FONTS.map((font) => `family=${font.query}`).join('&') +
    '&display=swap';

export function fontStack(name) {
    const font = FONTS.find((f) => f.name === name);
    return font ? font.stack : undefined;
}
```

- `FONTS` to lista czcionek do wyboru w edytorze. Każda ma nazwę wyświetlaną, `stack` (wartość CSS `font-family` z zapasowymi czcionkami, gdyby Google Fonts się nie załadowało) i `query` (fragment adresu Google Fonts z grubościami).
- `GOOGLE_FONTS_URL` pobiera wszystkie czcionki naraz. Używają go edytor i podgląd, gdzie użytkownik może wybrać dowolną.
- Opublikowana strona dołącza **tylko czcionki faktycznie użyte** (funkcja `collectFonts` w `renderPage.jsx`, rozdz. [13.1](#131-publikacja-strony-i-ssr)).
- `fontStack(name)` zamienia nazwę zapisaną w treści strony (np. `"Outfit"`) na wartość CSS.

## 9.9 Dwujęzyczność: `src/lang/`

Interfejs działa po polsku (domyślnie) i po angielsku. Przełącznik „EN / PL” jest w nawigacji i w pasku edytora. Tłumaczenia obsługuje własny, mały moduł w trzech plikach:

```text
src/lang/
├── lang.js            stan języka, funkcja t(), hook useLang()
├── translations.js    wszystkie teksty: obiekt { pl: {...}, en: {...} }
└── LangButton.jsx     przycisk przełączający język
```

### `translations.js`: teksty

```js
const translations = {
    pl: {
        loading: 'Ładowanie…',
        nav: {
            templates: 'Szablony',
            myPages: 'Moje strony',
            logIn: 'Zaloguj się',
            // ...
        },
        account: {
            greeting: 'Cześć, {name}',
            // ...
        },
        pricing: {
            free: ['Do 5 szkiców', 'Wszystkie szablony', 'Edytor z podglądem na żywo'],
            // ...
        },
        // home, footer, plans, auth, errors, gallery, editor
    },
    en: {
        // te same klucze po angielsku
    },
};

export default translations;
```

- Teksty są pogrupowane według widoków: `nav`, `home`, `footer`, `plans`, `pricing`, `auth`, `errors`, `gallery`, `account`, `editor`. Obie wersje językowe muszą mieć **te same klucze**.
- **`{name}`** to miejsce na wartość wstawianą przy wywołaniu, np. imię użytkownika.
- Wartością może być też **tablica** (lista cech planu w `pricing`). Komponent dostaje wtedy całą tablicę i rysuje ją jako listę.

### `lang.js`: logika

```js
import { useSyncExternalStore } from 'react';
import translations from './translations';

const STORAGE_KEY = 'pagecraft-lang';
const listeners = new Set();
let lang = localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'pl';
document.documentElement.lang = lang;

export function getLang() {
    return lang;
}

export function t(key, values = {}) {
    const text = key.split('.').reduce((part, name) => part?.[name], translations[lang]);
    if (typeof text !== 'string') {
        return text ?? key;
    }
    return text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
}

export function setLang(next) {
    lang = next;
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next;
    listeners.forEach((listener) => listener());
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useLang() {
    const current = useSyncExternalStore(subscribe, () => lang);
    return { lang: current, setLang, t };
}
```

**Stan języka** to zwykła zmienna `lang` w module. Przy pierwszym imporcie odczytuje zapamiętany wybór z `localStorage` (klucz `pagecraft-lang`). Każda wartość inna niż `en` daje polski, więc błędny wpis nie zepsuje aplikacji. Od razu ustawia też atrybut `lang` elementu `<html>`, ważny dla czytników ekranu (czytają tekst z właściwą wymową) i wyszukiwarek.

**`t(key, values)`** zwraca tekst dla klucza w bieżącym języku. Krok po kroku dla `t('account.greeting', { name: 'Jakub' })`:

1. `key.split('.')` daje `['account', 'greeting']`.
2. `reduce` schodzi po kolei w głąb obiektu: `translations.pl` → `.account` → `.greeting`, czyli `'Cześć, {name}'`. Operator `?.` sprawia, że brakujący poziom daje `undefined` zamiast błędu.
3. Jeśli wynik nie jest tekstem: tablicę (lista cech planu) zwraca bez zmian, a gdy klucza nie ma (`undefined`), zwraca sam klucz. Brakujące tłumaczenie widać więc od razu na ekranie jako `account.greeting`, a aplikacja się nie wysypuje.
4. `replace` z wyrażeniem regularnym `/\{(\w+)\}/g` znajduje każde `{słowo}` i podstawia `values[słowo]`. Jeśli wartości nie podano, zostawia `{słowo}` bez zmian. Wynik: `'Cześć, Jakub'`.

**`setLang(next)`** zmienia język, zapamiętuje go w `localStorage`, ustawia `lang` na `<html>` i powiadamia wszystkich słuchaczy.

**`useLang()`** to hook dla komponentów. `useSyncExternalStore(subscribe, () => lang)` robi dwie rzeczy: przy pierwszym rysowaniu zapisuje komponent na liście słuchaczy (`subscribe`), a po każdym powiadomieniu sprawdza, czy `lang` się zmienił, i jeśli tak, rysuje komponent na nowo. Dzięki temu po kliknięciu przełącznika cała widoczna aplikacja od razu zmienia język bez przeładowania strony.

> **Dlaczego tak?** Interfejs ma około 200 krótkich tekstów i dwa języki. Własny moduł to 36 linii kodu, które łatwo wytłumaczyć, zamiast zewnętrznej biblioteki (wersja biznesowa używała i18next). Ceną jest brak automatycznych form liczby mnogiej (1 strona, 2 strony, 5 stron). Teksty są więc sformułowane tak, żeby ich nie potrzebowały, np. „Opublikowane strony: 3” zamiast „3 opublikowane strony”.

**Ważne przy pisaniu komponentów:** komponent, który wyświetla teksty, musi pobierać `t` przez `useLang()`. Wtedy zapisuje się jako słuchacz i odświeży się po zmianie języka. Samo `import { t }` wystarcza tylko w zwykłych funkcjach wywoływanych w trakcie rysowania (np. `getErrorMessage`, `formatDate`), bo te i tak wykonają się ponownie, gdy komponent, który je wywołuje, narysuje się na nowo.

### `LangButton.jsx`

```jsx
export default function LangButton({ className = 'lang-button' }) {
    const { lang, setLang } = useLang();
    return (
        <button type="button" className={className} onClick={() => setLang(lang === 'pl' ? 'en' : 'pl')}>
            {lang === 'pl' ? 'EN' : 'PL'}
        </button>
    );
}
```

Przycisk pokazuje język, na który się przełączy (po polsku napis „EN”). Parametr `className` pozwala użyć go z innym wyglądem: w edytorze dostaje klasę `ed-lang`.

### Czego moduł nie tłumaczy

- **Komunikatów backendu.** Backend odpowiada zawsze po polsku, więc błąd „Ten adres jest już zajęty.” zobaczy też użytkownik angielski. Rozwiązaniem byłoby wysyłanie przez backend kodów błędów (np. `SLUG_TAKEN`) zamiast gotowych zdań i tłumaczenie ich na froncie.
- **Etykiet pól w edytorze.** Etykiety, nazwy sekcji i presetów są wpisane po polsku w definicjach szablonów (rozdz. [10.2](#102-anatomia-definitionjs)), bo definicje używa też paczka SSR na serwerze. Teksty wspólne edytora (przyciski, statusy, okno publikacji) są tłumaczone.
- **Nazw szablonów z bazy** (np. „Lokalna firma”).

### Jak dodać nowy tekst

1. Dopisz klucz w obu językach w `translations.js`, w tym samym miejscu struktury.
2. W komponencie: `const { t } = useLang();` i `{t('grupa.klucz')}`.
3. Wartość do wstawienia: w tekście `{nazwa}`, w kodzie `t('grupa.klucz', { nazwa: wartość })`.

## 9.10 Jak zorganizowane są style

Aplikacja ma **dwa osobne zestawy kolorów**:

- **Część publiczna** (strona główna, logowanie, galeria, panel konta) jest ciemna, z gradientami. Zmienne są w `src/index.css` i pochodzą z pierwszej wersji strony głównej projektu (lipiec 2026).
- **Edytor** jest jasny. Jego zmienne `--ui-*` są na początku `src/pages/editor/editor.css`.

### `src/index.css`: zmienne i elementy wspólne

```css
:root {
    --font-primary: 'Inter', sans-serif;
    --font-mono: 'DM Mono', monospace;
    --font-display: 'Outfit', sans-serif;
    --color-green-rgb: 77, 255, 160;
    --color-cyan-rgb: 0, 212, 255;
    --color-purple-rgb: 196, 170, 255;
    --color-orange-rgb: 255, 155, 122;
    /* ... */
    --color-bg: #0A0A0A;
    --surface-1: #ffffff05;
    /* ... surface-2 … surface-6: coraz mniej przezroczysta biel */
    --text-primary: #F0F0F0;
    --text-muted: #868686;
    /* ... */
    --radius-sm: 16px;
    --radius-lg: 24px;
    --gradient-hero-bg: linear-gradient(135deg, rgb(0, 0, 34), rgb(0, 7, 0), rgb(26, 26, 26), rgb(0, 0, 7), rgb(26, 0, 20));
}
```

- **Kolory akcentów jako trzy liczby** (`77, 255, 160`), a nie `#4dffa0`. Dzięki temu tego samego koloru można użyć z dowolną przezroczystością: `rgb(var(--color-green-rgb))` to pełny kolor, a `rgba(var(--color-green-rgb), 0.07)` to delikatne tło plakietki.
- **Powierzchnie (`--surface-1` … `--surface-6`)** to biel z przezroczystością od 2% do 22% (dwie ostatnie cyfry zapisu `#ffffff05` to kanał alfa). Nałożone na czarne tło dają kolejne odcienie szarości: tło karty, obramowanie, obramowanie przy najechaniu.
- **Tekst gradientowy** (klasy `gradient1`, `gradient2`, `gradient3`): tło elementu to gradient, `background-clip: text` przycina je do kształtu liter, a przezroczysty kolor tekstu (`-webkit-text-fill-color: transparent`) odsłania gradient.

Dalej plik definiuje **klasy wspólne**, z których korzystają wszystkie widoki części publicznej:

| Klasa | Co to jest |
|---|---|
| `.btn` | Główny przycisk: zielony gradient, ciemny tekst. Nieaktywny ma `filter: brightness(0.8)`, a po najechaniu jaśnieje do 1 |
| `.btn-outline`, `.btn-danger`, `.btn-small` | Warianty: przycisk z ramką, pomarańczowy do usuwania, mniejszy. Fioletowy `.btn-purple` z cennika jest w `home.css` |
| `.navbar`, `.logo`, `.footer`, `.bottom` | Nawigacja i stopka (rozdz. [9.7](#97-srcassetscomponentsapplayoutjsx-nawigacja-i-stopka)) |
| `.page`, `.page-head`, `.label`, `.lead` | Kontener treści (maks. 1100 px), wyśrodkowany nagłówek podstrony, mała etykieta nad tytułem, tekst wprowadzenia |
| `.card` | Karta: prawie przezroczyste tło, cienka ramka, zaokrąglenie 24 px |
| `.badge`, `.badge-live`, `.badge-danger` | Plakietki statusu, np. „Opublikowana” na zielono |
| `.message`, `.message-error`, `.message-success` | Komunikaty pod formularzami |
| `.form`, `.form-row`, `.checkbox` | Formularze: etykieta nad polem, pola w kolumnie, w `.form-row` obok siebie |
| `.categories`, `.tag` | Przyciski filtrów (fioletowy aktywny) i kolorowe plakietki kategorii, wspólne dla strony głównej i galerii |
| `.plans`, `.plan` | Karty planów w zakładce Plan panelu konta |

Style konkretnego widoku są w jego katalogu: `home/home.css`, `auth/auth.css`, `templateGallery/templateGallery.css`, `account/account.css`. Każdy komponent importuje swój plik (`import './home.css'`), a Vite i tak składa je w jeden plik CSS.

### Edytor i szablony

- **`editor.css`** ma własne zmienne `--ui-*` (jasne, ciepłe kolory) i klasy z przedrostkiem `ed-`. Przedrostek gwarantuje, że style edytora nie zderzą się ze stylami części publicznej (rozdz. [11.12](#1112-editorcss-układ)).
- **CSS Modules** (pliki `*.module.css`) w szablonach stron. Vite zamienia nazwy klas na unikalne (np. `.hero` na `._hero_x7k2a_12`), więc style jednego szablonu nie wpływają na inne ani na interfejs. W komponencie używa się ich przez obiekt: `className={styles.hero}`.

### Responsywność

Układ opiera się na **flexboxie z zawijaniem** (`display: flex; flex-wrap: wrap`). Elementy, które mają `flex: 1 1 300px`, zajmują po 300 px i rosną, a gdy się nie mieszczą, przechodzą do kolejnego wiersza. Dzięki temu karty szablonów, planów i liczniki same układają się w 3, 2 albo 1 kolumnę zależnie od szerokości ekranu, prawie bez zapytań `@media`. Zapytania `@media (max-width: 600px)` zmniejszają tylko odstępy, a hero na telefonie przestaje zajmować cały ekran. Edytor poniżej 760 px pokazuje formularz i podgląd na przemian, przełączane przyciskami na dole ekranu (rozdz. [11.12](#1112-editorcss-układ)).

# 10. Szablony stron

Szablon to gotowy projekt strony, który użytkownik wypełnia własną treścią. To najważniejsza część „generatora stron”, bo od budowy szablonu zależy, jak działają edytor, podgląd i publikacja.

## 10.1 Z czego składa się szablon

Każdy szablon to katalog w `src/pages/templates/` z trzema plikami. Przykład dla Bistro:

```text
src/pages/templates/bistro/
├── definition.js       DANE: jakie pola ma formularz, jakie są wartości domyślne, jakie presety kolorów
├── Bistro.jsx          WYGLĄD: komponent React, który z treści rysuje stronę
└── bistro.module.css   STYL: CSS szablonu
```

Ten podział oddziela **opis danych** od **wyglądu**. Edytor nie zna żadnego szablonu z nazwy. Czyta jego definicję i na jej podstawie sam buduje formularz. Komponent szablonu nie wie nic o edytorze. Dostaje gotowy obiekt `content` i rysuje stronę.

Ten sam komponent jest używany w dwóch miejscach:

| Miejsce | Jak | Plik |
|---|---|---|
| Podgląd w edytorze | Rysowany na żywo w `<iframe>` z bieżącą treścią | `src/pages/editor/Editor.jsx` |
| Publikacja | Zamieniany na statyczny HTML na serwerze | `src/ssr/renderPage.jsx` → `backend/ssr/renderPage.cjs` |

Galeria szablonów i strona główna nie rysują komponentu, tylko pokazują gotowe zdjęcie z `public/thumbnails/` (adres zapisany w tabeli `templates`).

## 10.2 Anatomia `definition.js`

```js
import Bistro from './Bistro';
import cssText from './bistro.module.css?inline';
import { templateImage } from '../assets';

export default {
    key: 'bistro',
    name: 'Bistro',
    category: 'food',
    version: 1,
    component: Bistro,
    css: cssText,

    presets: [
        { name: 'Cegła', theme: { primaryColor: '#9c3d2e', backgroundColor: '#fbf7f2', textColor: '#2b211c', font: 'Outfit', headingFont: 'Playfair Display', radius: 'soft' } },
        // ... jeszcze 3 presety
    ],

    defaultContent: {
        theme: { primaryColor: '#9c3d2e', backgroundColor: '#fbf7f2', textColor: '#2b211c', font: 'Outfit', headingFont: 'Playfair Display' },
        hero: {
            name: 'Bistro Pod Lipą',
            tagline: 'Kuchnia sezonowa w centrum Łodzi',
            image: templateImage('bistro/hero.webp'),
            buttonText: 'Zarezerwuj stolik',
        },
        menu: {
            heading: 'Menu',
            note: 'Karta zmienia się sezonowo. Zapytaj obsługę o danie dnia.',
            items: [
                { name: 'Żurek na zakwasie', description: 'z białą kiełbasą i jajkiem', price: '24 zł' },
                // ...
            ],
        },
        // ... about, gallery, hours, contact, socials
    },

    fields: [
        { section: 'Motyw', path: 'theme.primaryColor', type: 'color', label: 'Kolor akcentu' },
        { section: 'Sekcja główna', path: 'hero.name', type: 'text', label: 'Nazwa restauracji' },
        { section: 'Sekcja główna', path: 'hero.image', type: 'image', label: 'Zdjęcie w tle' },
        {
            section: 'Menu',
            path: 'menu.items',
            type: 'list',
            label: 'Dania',
            itemLabel: 'Danie',
            addLabel: 'Dodaj danie',
            itemFields: [
                { key: 'name', label: 'Nazwa', type: 'text' },
                { key: 'description', label: 'Opis', type: 'text' },
                { key: 'price', label: 'Cena', type: 'text' },
            ],
        },
        { section: 'Media społecznościowe', path: 'socials', type: 'links', label: 'Linki' },
        // ...
    ],
};
```

| Pole | Znaczenie |
|---|---|
| `key` | Identyfikator szablonu. Musi być równy `component_key` w tabeli `templates`. Po nim backend i frontend wiedzą, o który szablon chodzi |
| `name` | Nazwa szablonu po polsku, np. `'Lokalna firma'`. Domyślny tytuł nowej strony i nagłówek w edytorze |
| `category` | Kategoria (informacyjnie; filtry w galerii biorą kategorię z bazy) |
| `version` | Numer wersji definicji. Obecnie nigdzie nie jest czytany. Przyda się, gdyby zmiana struktury treści wymagała przekształcenia starych stron |
| `component` | Komponent React rysujący stronę |
| `css` | Tekst CSS szablonu (patrz „Dlaczego `?inline`” niżej) |
| `presets` | Gotowe zestawy kolorów i czcionek do wyboru jednym kliknięciem |
| `defaultContent` | Treść domyślna: przykładowe teksty i zdjęcia, którymi wypełniona jest nowa strona. Wyznacza też strukturę obiektu `content` |
| `fields` | Lista pól formularza w edytorze |

### Opis pola formularza

| Właściwość | Znaczenie |
|---|---|
| `section` | Nazwa sekcji formularza, w której pole się pojawi. Pola z tą samą sekcją są grupowane |
| `path` | Ścieżka do wartości w obiekcie treści, z kropkami: `'hero.name'` to `content.hero.name` |
| `type` | Rodzaj pola, decyduje o komponencie (tabela niżej) |
| `label` | Etykieta pola po polsku. Nie jest tłumaczona na angielski (rozdz. [9.9](#99-dwujęzyczność-srclang)) |
| `itemLabel`, `addLabel`, `itemFields` | Tylko dla `list`: nazwa jednego elementu (nagłówek „Danie 1”), napis na przycisku dodawania („Dodaj danie”) i pola elementu (każde z `key`, `label`, `type`). Bez `itemLabel` i `addLabel` edytor użyje ogólnych „Element” i „Dodaj” |
| `options`, `hint` | Tylko dla `choice`: lista opcji `{ value, label }` i podpowiedź pod polem |
| `presets` | Tylko dla `presets`: lista presetów |

### Typy pól

Mapowanie typów na komponenty jest w `src/pages/editor/fields/fieldTypes.js` (rozdz. [11.8](#118-pola-formularza-fields)).

| `type` | Komponent | Jaka wartość jest zapisywana w treści |
|---|---|---|
| `text` | `TextField` | tekst |
| `url` | `TextField` (pole URL z podpowiedzią o `https://`) | tekst |
| `email` | `TextField` (pole e-mail) | tekst |
| `textarea` | `TextareaField` | dłuższy tekst |
| `color` | `ColorField` | kolor `#rrggbb` |
| `font` | `FontField` | nazwa czcionki, np. `"Outfit"` |
| `styledText` | `StyledTextField` | obiekt `{ text, font, color }` (czcionka i kolor mogą być `null`, czyli „jak w motywie”) |
| `image` | `ImageField` | adres URL zdjęcia |
| `links` | `LinksField` | tablica `[{ name, url }]` |
| `list` | `ListField` | tablica obiektów z kluczami z `itemFields` |
| `presets` | `PresetField` | cały obiekt `theme` (pole ma ścieżkę `theme`) |
| `choice` | `ChoiceField` | jedna z wartości `options` |

> **Dlaczego tak?** Formularz opisany danymi zamiast pisany ręcznie dla każdego szablonu oznacza, że nowy szablon nie wymaga żadnej zmiany w edytorze. Wystarczy definicja i komponent. Edytor jest generyczny i ma tyle kodu, ile różnych typów pól, a nie tyle, ile szablonów.

> **Dlaczego `?inline`?** Zwykły import CSS w Vite wstrzykuje style do strony aplikacji. Szablon jest jednak rysowany w osobnym dokumencie (w `<iframe>` w edytorze i w HTML na serwerze), więc potrzebny jest **tekst CSS**, który można włożyć do znacznika `<style>` w tamtym dokumencie. Import z `?inline` zwraca CSS jako tekst. Komponent importuje ten sam plik jako moduł CSS (`styles.hero`). Vite tworzy nazwy klas deterministycznie (z nazwy pliku i klasy), więc nazwy w tekście CSS i w komponencie są identyczne.

## 10.3 `src/pages/templates/registry.js`: rejestr szablonów

```js
function withSeo(definition) {
    return {
        ...definition,
        defaultContent: { ...definition.defaultContent, seo: SEO_DEFAULTS },
        fields: [...definition.fields, ...SEO_FIELDS],
    };
}
function withThemeOptions(definition) {
    const fields = definition.presets ? [presetField(definition.presets), ...definition.fields] : definition.fields;
    return {
        ...definition,
        css: `${definition.css}\n${themeCss}`,
        defaultContent: {
            ...definition.defaultContent,
            theme: { ...THEME_OPTION_DEFAULTS, ...definition.defaultContent.theme },
        },
        fields: [...fields, ...EFFECT_FIELDS],
    };
}

function prepare(definition) {
    return withThemeOptions(withSeo(definition));
}

const templates = {
    [portfolioMinimal.key]: prepare(portfolioMinimal),
    [localBusiness.key]: prepare(localBusiness),
    [bistro.key]: prepare(bistro),
    [eventInvite.key]: prepare(eventInvite),
    [resumeClassic.key]: prepare(resumeClassic),
};

export function getTemplate(key) {
    return templates[key] ?? null;
}
```

Rejestr to jedyne miejsce, które zna wszystkie szablony. Reszta aplikacji pobiera szablon przez `getTemplate(key)`.

Każda definicja przed rejestracją przechodzi przez dwie funkcje, które dodają elementy wspólne dla wszystkich szablonów:

- **`withSeo`** dopisuje sekcję „SEO” (tytuł i opis w Google, obrazek przy udostępnianiu linku) i jej wartości domyślne.
- **`withThemeOptions`**:
  - dodaje pole presetów **na początek** formularza (jeśli szablon ma presety),
  - dodaje sekcję „Efekty” (zaokrąglenia, animacje, efekt najechania) **na koniec**,
  - dokleja do CSS szablonu wspólny CSS efektów (`themeOptions.css`),
  - uzupełnia `theme` domyślnymi wartościami efektów. Wartości z szablonu mają pierwszeństwo, bo są rozwijane później (`...definition.defaultContent.theme`).

Kolejność sekcji w formularzu wynika z kolejności pól: Motyw (z presetami na górze), sekcje szablonu, SEO, Efekty.

> **Dlaczego tak?** To wzorzec „dekoratora”: funkcja bierze obiekt i zwraca rozszerzoną kopię, nie zmieniając oryginału. Wspólne pola są zdefiniowane raz, a nie kopiowane do pięciu definicji. Nowy wspólny element, np. pole „favicon”, można dodać w jednym miejscu.

## 10.4 `src/pages/templates/themeOptions.js`: wspólne ustawienia wyglądu

### Domyślne efekty i zaokrąglenia

```js
export const THEME_OPTION_DEFAULTS = {
    radius: 'soft',
    motion: 'subtle',
    hover: 'lift',
};

const RADIUS_SCALE = { sharp: 0, soft: 1, round: 1.6 };
```

`RADIUS_SCALE` zamienia nazwę zaokrąglenia na mnożnik. CSS szablonów mnoży przez niego promienie zaokrągleń (np. `border-radius: calc(18px * var(--rs, 1))`), więc „ostre” rogi to 0, a „okrągłe” to 1,6 raza więcej niż „miękkie”.

### Czytelny kolor tekstu na przycisku

```js
function channel(value) {
    const part = value / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
}

function luminance(hex) {
    const match = /^#?([\da-f]{6})$/i.exec(hex ?? '');
    if (!match) {
        return 0;
    }
    const value = parseInt(match[1], 16);
    return 0.2126 * channel((value >> 16) & 255) + 0.7152 * channel((value >> 8) & 255) + 0.0722 * channel(value & 255);
}

export function readableOn(color) {
    const level = luminance(color);
    const withWhite = 1.05 / (level + 0.05);
    const withDark = (level + 0.05) / 0.06;
    return withWhite >= withDark ? '#ffffff' : '#141414';
}
```

Użytkownik może wybrać dowolny kolor akcentu, a napis na przycisku w tym kolorze musi być czytelny. `readableOn` wybiera biały albo prawie czarny tekst według wzoru na kontrast z wytycznych dostępności WCAG:

1. **`luminance`** liczy jasność względną koloru (0 = czarny, 1 = biały). Rozbija kolor `#rrggbb` na składowe R, G, B (przesunięcia bitowe `>> 16`, `>> 8` i maska `& 255`).
2. **`channel`** zamienia składową z zapisu sRGB na wartość liniową (oko postrzega jasność nieliniowo).
3. Składowe są ważone: zielony 0,7152, czerwony 0,2126, niebieski 0,0722, bo oko jest najbardziej czułe na zieleń.
4. **Kontrast** to `(jaśniejszy + 0,05) / (ciemniejszy + 0,05)`. Biały ma jasność 1, więc kontrast z białym to `1,05 / (L + 0,05)`. Kolor `#141414` ma jasność około 0,007, więc kontrast z nim to w przybliżeniu `(L + 0,05) / 0,06`.
5. Wygrywa kolor dający większy kontrast.

### Atrybuty motywu dla komponentu

```js
export function themeAttributes(theme) {
    return {
        style: {
            '--accent': theme.primaryColor,
            '--on-accent': readableOn(theme.primaryColor),
            '--bg': theme.backgroundColor,
            '--ink': theme.textColor,
            '--font': fontStack(theme.font),
            '--display': fontStack(theme.headingFont),
            '--rs': RADIUS_SCALE[theme.radius] ?? 1,
        },
        'data-motion': theme.motion ?? 'none',
        'data-hover': theme.hover ?? 'none',
    };
}
```

Każdy szablon rozwija wynik na głównym elemencie: `<div className={styles.page} {...themeAttributes(theme)}>`. Ustawienia z edytora trafiają do HTML jako:

- **zmienne CSS** w atrybucie `style`. CSS szablonu używa ich wszędzie (`background: var(--bg)`, `color: var(--ink)`), więc zmiana koloru w edytorze to zmiana jednej zmiennej,
- **atrybuty `data-motion` i `data-hover`**, które włączają odpowiednie reguły w `themeOptions.css`.

### Pola sekcji „Efekty” i pole presetów

`EFFECT_FIELDS` to trzy pola typu `choice`: zaokrąglenia (ostre / miękkie / okrągłe), animacje (brak / subtelne / żywe) i efekt najechania (brak / uniesienie / poświata). `presetField(presets)` tworzy pole typu `presets` ze ścieżką `theme`.

## 10.5 `themeOptions.css`: animacje i efekty bez JavaScriptu

```css
@media (prefers-reduced-motion: no-preference) {
    @supports (animation-timeline: view()) {
        [data-motion='subtle'] section > *,
        [data-motion='lively'] section > *,
        [data-motion='lively'] [data-ui='card'] {
            animation: pc-reveal linear both;
            animation-timeline: view();
            animation-range: entry 0% entry min(100%, 240px);
        }

        [data-motion='lively'] {
            --pc-shift: 64px;
            --pc-scale: 0.94;
        }
    }
}

[data-hover='lift'] [data-ui='button']:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 24px -12px color-mix(in srgb, var(--ink) 60%, transparent);
}
```

- **Animacje przy przewijaniu** używają nowej funkcji CSS: `animation-timeline: view()`. Postęp animacji zależy od tego, jak bardzo element wjechał na ekran, a nie od czasu. Elementy sekcji wysuwają się i pojawiają podczas przewijania.
- **Dlaczego CSS, a nie JavaScript?** Opublikowane strony nie mają JavaScriptu (CSP blokuje skrypty, rozdz. [7.9](#79-routessitejs-serwowanie-opublikowanych-stron)). Animacje muszą działać samym CSS-em.
- **`@supports`**: przeglądarki bez tej funkcji pokazują treść normalnie, bez animacji (stopniowe ulepszanie, ang. progressive enhancement).
- **`prefers-reduced-motion`**: animacje działają tylko wtedy, gdy użytkownik nie prosił systemu o ograniczenie ruchu.
- **Efekty najechania**: szablony oznaczają przyciski i karty atrybutami `data-ui="button"` i `data-ui="card"`. CSS dodaje do nich uniesienie (`lift`) albo kolorową poświatę (`glow`) w kolorze akcentu. `color-mix` miesza kolor z przezroczystością, żeby cień pasował do motywu.

## 10.6 `seo.js`, `maps.js`, `assets.js`

### `seo.js`

```js
export const SEO_DEFAULTS = { title: '', description: '', image: '' };

export const SEO_FIELDS = [
    { section: 'SEO', path: 'seo.title', type: 'text', label: 'Tytuł w Google i na karcie przeglądarki' },
    { section: 'SEO', path: 'seo.description', type: 'textarea', label: 'Opis w Google' },
    { section: 'SEO', path: 'seo.image', type: 'image', label: 'Obrazek widoczny przy udostępnianiu linku' },
];
```

Te wartości trafiają do `<head>` opublikowanej strony: tytuł karty, opis w wynikach wyszukiwania i obrazek pokazywany przy udostępnieniu linku na Facebooku czy w komunikatorze (znaczniki Open Graph, rozdz. [13.1](#131-publikacja-strony-i-ssr)). Puste pola są pomijane albo zastępowane tytułem strony.

### `maps.js`

```js
const GENERIC_MAP_URL = /^https?:\/\/(www\.)?(maps\.google\.[a-z.]+|google\.[a-z.]+\/maps)\/?$/i;

export function mapsLink(mapUrl, address) {
    const custom = (mapUrl ?? '').trim();
    if (custom && !GENERIC_MAP_URL.test(custom)) {
        return custom;
    }
    const query = (address ?? '').trim();
    return query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : '';
}
```

Buduje link „Jak dojechać”:

1. Jeśli użytkownik wkleił własny link do mapy, używa go. Wyjątek to sama strona główna Google Maps (`GENERIC_MAP_URL`), która nie wskazuje żadnego miejsca.
2. W przeciwnym razie tworzy link wyszukiwania w Google Maps z adresu. `encodeURIComponent` zamienia spacje i polskie znaki na zapis bezpieczny w adresie URL.
3. Bez adresu zwraca pusty tekst, a szablon nie pokazuje przycisku.

Dzięki temu przycisk działa od razu po wpisaniu adresu, bez szukania linku do mapy.

### `assets.js`

```js
export const TEMPLATE_ASSETS = import.meta.env.VITE_ASSETS_URL || 'https://cdn.pg-craft.com/templates';

export function templateImage(path) {
    return `${TEMPLATE_ASSETS}/${path}`;
}
```

Zdjęcia domyślne szablonów (z darmowej licencji Unsplash) mają adresy w subdomenie `cdn.pg-craft.com`, czyli własnej domenie podpiętej do bucketu R2, w katalogu `templates/`. W `defaultContent` są pełnymi adresami, więc działają tak samo w edytorze i na opublikowanej stronie. Na liście zadań w dokumencie stanu projektu jest punkt „wgrać domyślne zdjęcia do R2 i ustawić `R2_PUBLIC_URL` na `https://cdn.pg-craft.com`”: jeśli zdjęcia domyślne się nie wyświetlają, sprawdź najpierw, czy pliki są w buckecie i czy subdomena jest podpięta.

## 10.7 Pięć szablonów

| Klucz | Nazwa | Kategoria | Sekcje treści | Presety |
|---|---|---|---|---|
| `portfolio_minimal` | Portfolio Minimal | portfolio | hero, about, projects, contact, socials | Papier i miedź, Monochromatyczny, Nocny atrament, Szałwia |
| `local_business` | Lokalna firma | business | hero, services, about, hours, contact, socials | Świeża mięta, Pudrowy róż, Grafit i złoto, Port |
| `bistro` | Bistro | food | hero, about, menu, gallery, hours, contact, socials | Cegła, Gaj oliwny, Wieczór, Niebieskie kafle |
| `event_invite` | Zaproszenie | event | hero, intro, schedule, location, rsvp | Las, Róż, Granat i złoto, Lawenda |
| `resume_classic` | CV | resume | profile, contact, experience, education, skills, links | Klasyczny granat, Butelkowa zieleń, Burgund, Tryb nocny |

Każdy ma sekcję motywu z trzema kolorami (akcent, tło, tekst) i dwiema czcionkami (nagłówki i tekst).

### Jak wygląda komponent szablonu (na przykładzie Bistro)

```jsx
export default function Bistro({ content }) {
    const { theme, hero, about, menu, gallery, hours, contact, socials } = content;
    const mapHref = mapsLink(contact.mapUrl, contact.address);

    return (
        <div className={styles.page} {...themeAttributes(theme)}>
            <section
                className={hero.image ? `${styles.hero} ${styles.heroWithImage}` : styles.hero}
                style={hero.image ? { backgroundImage: `url("${hero.image}")` } : undefined}
            >
                {/* ... nazwa, hasło, przycisk "Zarezerwuj" z linkiem tel: */}
            </section>

            <section id="menu" className={styles.menuSection}>
                <h2 className={styles.sectionTitle}>{menu.heading}</h2>
                <ul className={styles.menu}>
                    {menu.items.map((item, index) => (
                        <li className={styles.dish} key={index}>
                            {/* nazwa ..... cena, opis */}
                        </li>
                    ))}
                </ul>
            </section>

            {gallery.items.length > 0 && ( /* ... galeria, tylko gdy są zdjęcia */ )}
            {/* ... godziny, kontakt z linkiem "Jak dojechać", stopka z rokiem */}
        </div>
    );
}
```

Wspólne zasady we wszystkich szablonach:

- **Komponent jest „czysty”**: rysuje tylko to, co dostał w `content`. Nie ma stanu, efektów ani zapytań do API. Dlatego może być renderowany na serwerze do statycznego HTML.
- **Sekcje warunkowe**: pusta lista albo puste pole ukrywa element (`{gallery.items.length > 0 && ...}`, `{hero.tagline && ...}`), więc strona nie ma pustych miejsc.
- **Listy** są rysowane przez `.map()`, a każdy element ma `key`, którego React potrzebuje do śledzenia elementów listy.
- **Linki zewnętrzne** mają `target="_blank" rel="noreferrer"`: otwierają się w nowej karcie, a otwarta strona nie dostaje dostępu do naszej karty ani adresu, z którego przyszedł użytkownik.
- **Kotwice** (`href="#menu"`) przewijają do sekcji tej samej strony.
- **Stałe napisy** w szablonach (np. „Jak dojechać”, „Kontakt”, „Telefon”) są po polsku, bo strony są dla polskich odbiorców. Wszystkie treści są edytowalne.

Funkcje pomocnicze w komponentach:

| Funkcja | Gdzie | Co robi |
|---|---|---|
| `initials(name)` | Portfolio, Lokalna firma, CV | Pierwsze litery dwóch pierwszych słów, np. „Anna Nowak” daje „AN”. Pokazywane w kółku, gdy nie ma zdjęcia |
| `telHref(phone)` | Bistro, Lokalna firma, Zaproszenie, CV | Link `tel:` z samymi cyframi i plusem, np. `+48 42 123 45 67` daje `tel:+48421234567`. Na telefonie kliknięcie wybiera numer |
| `displayUrl(url)` | CV | Usuwa `https://` i końcowy `/` z linku do wyświetlenia |
| `mailSubject` | Zaproszenie | Temat wiadomości dla przycisku potwierdzenia obecności (`mailto:...?subject=Potwierdzenie obecności: ...`), zakodowany przez `encodeURIComponent` |
| `fontStack` | Portfolio | Czcionka nagłówka z pola `styledText`, gdy użytkownik ustawił inną niż w motywie |

## 10.8 Jak dodać nowy szablon

1. Utwórz katalog `src/pages/templates/mojSzablon/` z trzema plikami: komponent (`MojSzablon.jsx`), style (`mojSzablon.module.css`) i definicja (`definition.js` z `key`, `name`, `category`, `component`, `css` przez `?inline`, `presets`, `defaultContent`, `fields`).
2. W komponencie rozwiń `themeAttributes(theme)` na głównym elemencie i oznacz przyciski oraz karty atrybutami `data-ui="button"` i `data-ui="card"`. W CSS używaj zmiennych `--accent`, `--bg`, `--ink`, `--font`, `--display`, `--rs`.
3. Zarejestruj szablon w `registry.js`: `[mojSzablon.key]: prepare(mojSzablon)`.
4. Dodaj wiersz do `backend/prisma/seed.sql` (nazwa, kategoria, `component_key` równy `key`, miniatura), wgraj miniaturę do `public/thumbnails/` i uruchom seed.
5. Jeśli kategoria jest nowa, dopisz jej nazwę w obu językach w `src/lang/translations.js` pod `gallery.categories` (filtry galerii i plakietki na stronie głównej biorą nazwy stamtąd).
6. Przebuduj paczkę SSR (`npm run build:ssr`) i zrestartuj backend. Na produkcji robi to wdrożenie.

# 11. Edytor

Edytor (`/editor/:id` i `/editor/new/:templateKey`) to miejsce, w którym użytkownik buduje stronę: po lewej formularz, po prawej podgląd na żywo. Zmiany zapisują się same, a gotową stronę publikuje się w oknie publikacji.

## 11.1 Jak działa edytor: przegląd

```text
EditorPage                      pobiera stronę z API albo przygotowuje nową z szablonu
└── Editor                      główny komponent edytora
    ├── useReducer(contentReducer)        stan: treść strony (content)
    ├── useState                          tytuł, urządzenie podglądu, panel mobilny, stan publikacji
    ├── useAutosave(...)                  zapis z opóźnieniem, tworzenie szkicu, status zapisu
    ├── EditorContext.Provider            udostępnia ensurePageId polom zdjęć
    ├── pasek górny                       tytuł, status, komputer/telefon, język, reset, publikuj
    ├── PageEdit                          formularz wygenerowany z template.fields
    │   └── pola (TextField, ImageField, ListField…)  →  dispatch({ type: 'set', path, value })
    ├── PreviewFrame                      <iframe> z szablonem
    │   └── <Template content={content} />
    └── PublishModal                      okno publikacji (gdy otwarte)
```

**Jedna zmiana w polu przechodzi przez cały cykl:**

1. Użytkownik wpisuje literę w polu „Nazwa restauracji”.
2. Pole wywołuje `onChange("Bistro X")`, a `PageEdit` zamienia to na akcję `dispatch({ type: 'set', path: 'hero.name', value: 'Bistro X' })`.
3. Reducer zwraca **nowy** obiekt treści ze zmienioną wartością.
4. React rysuje `Editor` ponownie: formularz pokazuje nową wartość, a podgląd w ramce nową nazwę restauracji. Dzieje się to od razu, bez udziału serwera.
5. `useAutosave` widzi, że treść różni się od zapisanej. Jeśli przez sekundę nie będzie kolejnej zmiany, wyśle `PATCH /api/pages/:id`.

## 11.2 `EditorPage.jsx`: przygotowanie strony

```jsx
export default function EditorPage() {
    const { t } = useLang();
    const { id, templateKey } = useParams();
    const [page, setPage] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (templateKey) return;
        let ignore = false;
        api.get(`/pages/${id}`)
            .then((response) => { if (!ignore) setPage(response.data.page); })
            .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
        return () => { ignore = true; };
    }, [id, templateKey]);

    if (templateKey) {
        const newTemplate = getTemplate(templateKey);
        if (!newTemplate) return <EditorMessage>{t('editor.unavailable')}</EditorMessage>;
        const draft = { id: null, title: newTemplate.name, status: false, slug: null, content: {} };
        return <Editor key={`new-${templateKey}`} page={draft} template={newTemplate} />;
    }

    if (error) return <EditorMessage>{error}</EditorMessage>;
    if (!page) return <p className="ed-message">{t('loading')}</p>;

    const template = getTemplate(page.templates.component_key);
    if (!template) return <EditorMessage>{t('editor.unavailable')}</EditorMessage>;

    return <Editor key={page.id} page={page} template={template} />;
}
```

Komponent obsługuje dwa adresy:

- **`/editor/new/bistro`, czyli nowa strona.** Nic nie pobiera z API. Tworzy w pamięci szkic bez `id`, z tytułem równym nazwie szablonu (np. „Lokalna firma”) i pustą treścią. Strona w bazie powstanie dopiero przy pierwszej zmianie (rozdz. [11.5](#115-useautosavejs-automatyczny-zapis)).
- **`/editor/12`, czyli istniejąca strona.** Pobiera stronę z API. W trakcie pokazuje napis „Ładowanie…”, a przy błędzie komunikat z linkiem do listy stron (`EditorMessage`, mały komponent w tym samym pliku). Szablon wybiera po `component_key` zwróconym przez API.

Dwa wzorce warte zapamiętania:

- **Flaga `ignore`.** Jeśli użytkownik opuści stronę albo zmieni `id`, zanim przyjdzie odpowiedź, funkcja sprzątająca efektu ustawia `ignore = true`, a spóźniona odpowiedź jest pomijana. Bez tego stara odpowiedź mogłaby nadpisać nowszy stan. Ten sam wzorzec jest we wszystkich komponentach pobierających dane.
- **`key` na `<Editor>`.** Zmiana `key` każe Reactowi utworzyć komponent od nowa, z czystym stanem. Przy przejściu z jednej strony do drugiej edytor nie zachowa więc treści poprzedniej.

## 11.3 `contentState.js`: operacje na treści

### `getIn` i `setIn`

```js
export function getIn(obj, path) {
    return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

export function setIn(obj, keys, value) {
    if (keys.length === 0) {
        return value;
    }

    const [key, ...rest] = keys;

    const copy = Array.isArray(obj) ? [...obj] : { ...obj };
    copy[key] = setIn(obj?.[key], rest, value);
    return copy;
}
```

- **`getIn(content, 'hero.name')`** odczytuje wartość po ścieżce z kropkami. `reduce` przechodzi kolejno po kluczach, a `?.` zwraca `undefined` zamiast błędu, gdy po drodze czegoś brakuje.
- **`setIn(content, ['hero', 'name'], 'X')`** zwraca **nowy** obiekt ze zmienioną wartością, nie zmieniając starego. Działa rekurencyjnie: kopiuje każdy poziom na ścieżce i ustawia nową wartość na końcu. Gałęzie poza ścieżką nie są kopiowane, tylko przenoszone (to samo odwołanie).

Przykład:

```text
przed:  content ──► { hero ──► { name: 'A', tagline: 'B' },  menu ──► {...} }
setIn(content, ['hero','name'], 'X')
po:     nowy    ──► { hero ──► { name: 'X', tagline: 'B' },  menu ──► (ten sam obiekt co przed) }
         nowy obiekt     nowy obiekt
```

> **Dlaczego tak?** React rozpoznaje zmianę stanu po odwołaniu (`stary === nowy`). Zmiana obiektu w miejscu (`content.hero.name = 'X'`) nie zmieniłaby odwołania, więc React mógłby nie narysować zmiany, a `useReducer` wymaga, żeby reducer zwracał nowy stan. Kopiowanie tylko ścieżki jest tanie, nawet przy dużej treści.

### `contentReducer`

```js
export function contentReducer(state, action) {
    switch (action.type) {
        case 'set':
            return setIn(state, action.path.split('.'), action.value);

        case 'reset':
            return action.content;

        default:
            throw new Error(`Unknown action type: ${action.type}`);
    }
}
```

Dwie akcje: `set` (zmień wartość pod ścieżką) i `reset` (zastąp całą treść, używane przez przycisk „Resetuj”). Nieznana akcja to błąd programisty, więc reducer rzuca wyjątek.

### `withDefaults`: uzupełnianie brakujących wartości

```js
export function withDefaults(defaults, saved) {
    if(saved === undefined) {
        return defaults;
    }
    if (!isPlainObject(defaults) || !isPlainObject(saved)) {
        return saved;
    }

      const result = { ...defaults };
  for (const key of Object.keys(saved)) {
      result[key] =  withDefaults(defaults[key], saved[key]);
  }
  return result;
}
```

Głęboko łączy treść domyślną szablonu z zapisaną treścią strony. Zasady:

1. Brak zapisanej wartości: bierzemy domyślną.
2. Jeśli któraś strona nie jest zwykłym obiektem (tekst, liczba, **tablica**), wygrywa zapisana. Tablice nie są łączone. Lista dań użytkownika zastępuje listę domyślną w całości, nawet gdy jest pusta (użytkownik usunął wszystkie dania).
3. Dwa obiekty: zaczynamy od kopii domyślnych i dla każdego klucza z zapisanych łączymy rekurencyjnie.

Gdzie jest używana:

- **Nowa strona** ma treść `{}`, więc wynik to pełna treść domyślna.
- **Stara strona po zmianie szablonu.** Jeśli do szablonu dodano nowe pole (np. sekcję SEO albo ustawienie animacji), strony zapisane wcześniej nie mają tej wartości. `withDefaults` uzupełnia ją domyślną, więc nie trzeba migrować danych w bazie.
- **Publikacja** na serwerze robi to samo (`renderPage.jsx`), więc opublikowana strona wygląda jak podgląd.

## 11.4 `Editor.jsx`: główny komponent

### Stan

```js
const [device, setDevice] = useState('desktop');
const [pane, setPane] = useState('edit');
const [title, setTitle] = useState(page.title || t('editor.untitled'));
const [publication, setPublication] = useState({ status: page.status, slug: page.slug });
const [isPublishOpen, setIsPublishOpen] = useState(false);
const [content, dispatch] = useReducer(
    contentReducer,
    page.content,
    (saved) => withDefaults(template.defaultContent, saved)
);
```

- `device`: podgląd komputerowy albo telefoniczny.
- `pane`: na wąskim ekranie widać na przemian formularz albo podgląd.
- `publication`: czy strona jest opublikowana i pod jakim adresem. Aktualizowane po publikacji w oknie.
- `useReducer` z **trzecim argumentem**: funkcja inicjalizująca wykonuje się tylko raz, przy tworzeniu komponentu. Zamienia zapisaną treść na pełną treść z wartościami domyślnymi.

### Tworzenie strony i autozapis

```js
const createPage = useCallback(async (payload) => {
    const response = await api.post('/pages', { templateKey: template.key, ...payload });
    const id = response.data.page.id;
    window.history.replaceState(window.history.state, '', `/editor/${id}`);
    return id;
}, [template.key]);
const { status: saveStatus, pageId, error: saveError, ensurePageId } = useAutosave(
    page.id,
    { title: title.trim() || t('editor.untitled'), content },
    createPage
);
const editorContext = useMemo(() => ({ ensurePageId }), [ensurePageId]);
const canPublish = saveStatus === 'saved' || saveStatus === 'preview';
```

- **`createPage`** tworzy stronę w bazie (`POST /api/pages`) i podmienia adres w pasku przeglądarki z `/editor/new/bistro` na `/editor/12`. Robi to przez `history.replaceState`, a nie przez nawigację React Routera. Router nie zauważa zmiany, więc edytor nie jest tworzony od nowa (nie znika fokus z pola ani treść). Jednocześnie odświeżenie strony albo zakładka prowadzą już do zapisanej strony.
- **`useAutosave`** dostaje identyfikator strony (albo `null`), dane do zapisu (tytuł i treść) oraz funkcję tworzenia strony.
- **`canPublish`**: publikować można tylko wtedy, gdy wszystko jest zapisane (albo strona jest jeszcze nietknięta). Publikacja renderuje treść **z bazy**, więc niezapisane zmiany nie trafiłyby na stronę.

```js
async function openPublish() {
    try {
        await ensurePageId();
        setIsPublishOpen(true);
    } catch {
        setIsPublishOpen(false);
    }
}
```

Przed otwarciem okna publikacji strona musi istnieć w bazie, więc `ensurePageId` tworzy ją, jeśli trzeba. Dotyczy to sytuacji, gdy użytkownik chce opublikować stronę z treścią domyślną bez żadnej zmiany.

### Układ

- **Pasek górny**: powrót do konta, pole tytułu (maks. 100 znaków), plakietka „Podgląd / Szkic / Opublikowana”, status zapisu („Zapisano”, „Niezapisane zmiany”, „Zapisywanie…”, „Nie zapisano”, „Zmień cokolwiek, żeby zapisać szkic”), przełącznik komputer/telefon (aktywny przycisk ma klasę `active` i `aria-pressed`), przełącznik języka (`LangButton`), „Resetuj” (przywraca treść domyślną szablonu, z potwierdzeniem `window.confirm`) i „Opublikuj” albo „Aktualizuj”.
- **Panel boczny**: nagłówek, ewentualny błąd zapisu z linkiem do listy stron (np. gdy przekroczono limit 5 szkiców, użytkownik musi usunąć któryś) i formularz `PageEdit`.
- **Obszar podglądu**: ramka szerokości komputera albo 390 px (telefon) z `PreviewFrame`.
- **Przełącznik paneli** na dole ekranu, widoczny tylko na wąskich ekranach.
- Efekt przy starcie dodaje do `<head>` aplikacji link do wszystkich czcionek Google, żeby lista czcionek w formularzu pokazywała każdą w jej własnym kroju.

## 11.5 `useAutosave.js`: automatyczny zapis

Najbardziej złożony hook w aplikacji. Odpowiada za cztery rzeczy: zapis z opóźnieniem, utworzenie strony przy pierwszej zmianie, zapis przy wyjściu z edytora i ostrzeżenie przed zamknięciem karty.

### Stan i referencje

```js
const SAVE_DELAY = 1000;

export default function useAutosave(initialPageId, data, createPage) {
    const json = JSON.stringify(data);
    const [pageId, setPageId] = useState(initialPageId);
    const [savedJson, setSavedJson] = useState(json);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const pageIdRef = useRef(initialPageId);
    const latestRef = useRef(json);
    const creatingRef = useRef(null);
    const pendingRef = useRef(null);

    const isDirty = json !== savedJson;
```

- **`json`**: dane zamienione na tekst przy każdym rysowaniu. Porównanie dwóch tekstów JSON to prosty sposób sprawdzenia, czy coś się zmieniło w głęboko zagnieżdżonym obiekcie. Treść ma najwyżej 100 KB, więc koszt jest pomijalny.
- **`savedJson`**: ostatnio zapisana wersja. Na starcie równa bieżącej, więc edytor zaczyna jako „bez zmian”.
- **`isDirty`**: czy są niezapisane zmiany.
- **Referencje (`useRef`)** przechowują wartości potrzebne w kodzie asynchronicznym (timery, obietnice). Funkcja uruchomiona później „pamięta” stan z chwili, w której powstała (tzw. stale closure). Referencja zawsze zawiera aktualną wartość.
  - `pageIdRef`: identyfikator strony (od razu po utworzeniu, bez czekania na ponowne rysowanie),
  - `latestRef`: najnowszy JSON,
  - `creatingRef`: obietnica trwającego tworzenia strony,
  - `pendingRef`: niezapisany JSON do wysłania przy wyjściu z edytora.

```js
useLayoutEffect(() => {
    latestRef.current = json;
}, [json]);
```

`latestRef` jest aktualizowana w `useLayoutEffect`, czyli synchronicznie po każdym rysowaniu, zanim wykonają się timery i inne efekty.

### `ensurePageId`: strona powstaje przy pierwszej potrzebie

```js
const ensurePageId = useCallback(() => {
    if (pageIdRef.current) {
        return Promise.resolve(pageIdRef.current);
    }
    if (!creatingRef.current) {
        const sent = latestRef.current;
        creatingRef.current = createPage(JSON.parse(sent))
            .then((id) => {
                pageIdRef.current = id;
                setPageId(id);
                setSavedJson(sent);
                setError('');
                return id;
            })
            .catch((err) => {
                setError(getErrorMessage(err));
                throw err;
            })
            .finally(() => {
                creatingRef.current = null;
            });
    }
    return creatingRef.current;
}, [createPage]);
```

1. Strona już istnieje: zwraca jej identyfikator.
2. Nie istnieje i nikt jej nie tworzy: wysyła `POST /api/pages` z bieżącą treścią i zapamiętuje obietnicę w `creatingRef`.
3. Nie istnieje, ale tworzenie trwa: zwraca **tę samą** obietnicę. Jeśli autozapis i upload zdjęcia poproszą o identyfikator w tym samym momencie, powstanie jedna strona, a nie dwie.
4. Po utworzeniu `savedJson` dostaje wersję, która **faktycznie została wysłana** (`sent`). Jeśli użytkownik pisał w trakcie tworzenia, bieżący JSON jest inny, stan dalej jest „niezapisany” i następny cykl wyśle `PATCH`.

> **Dlaczego tak?** To „leniwe szkice”. Wejście do edytora z galerii i wyjście bez zmian nie tworzy w bazie pustej strony. Bez tego każde obejrzenie szablonu w edytorze zostawiałoby śmieciowy szkic i zużywało limit 5 szkiców.

### Zapis z opóźnieniem (debounce)

```js
useEffect(() => {
    if (!isDirty) {
        pendingRef.current = null;
        return;
    }
    pendingRef.current = json;

    const timer = setTimeout(async () => {
        setIsSaving(true);
        try {
            if (pageIdRef.current) {
                await api.patch(`/pages/${pageIdRef.current}`, JSON.parse(json));
                setSavedJson(json);
            } else {
                await ensurePageId();
            }
            setError('');
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setIsSaving(false);
        }
    }, SAVE_DELAY);

    return () => clearTimeout(timer);
}, [json, isDirty, ensurePageId]);
```

- Efekt uruchamia się przy każdej zmianie `json`. Ustawia timer na sekundę.
- **Funkcja sprzątająca kasuje poprzedni timer.** Przy szybkim pisaniu każda litera kasuje timer poprzedniej, a żądanie wysyła dopiero ostatnia zmiana po sekundzie przerwy. To technika **debounce**: zamiast żądania na każdą literę jest jedno żądanie na serię zmian.
- Jeśli strona istnieje, wysyła `PATCH`, a jeśli nie, tworzy ją (`ensurePageId`).
- Po sukcesie `savedJson = json`, więc status zmienia się na „Zapisano”. Błąd (np. brak sieci, limit szkiców) jest zapisywany i pokazywany w edytorze.

### Zapis przy wyjściu z edytora i ostrzeżenie przed zamknięciem karty

```js
useEffect(() => {
    return () => {
        const pending = pendingRef.current;
        if (!pending) {
            return;
        }
        if (pageIdRef.current) {
            api.patch(`/pages/${pageIdRef.current}`, JSON.parse(pending)).catch(() => {});
        } else if (!creatingRef.current) {
            createPage(JSON.parse(pending)).catch(() => {});
        }
    };
}, [createPage]);

useEffect(() => {
    if (!isDirty) return;

    function warnBeforeLeaving(event) {
        event.preventDefault();
        event.returnValue = '';
    }

    window.addEventListener('beforeunload', warnBeforeLeaving);
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving);
}, [isDirty]);
```

- **Wyjście z edytora w aplikacji** (np. kliknięcie „Wróć” pół sekundy po zmianie): funkcja sprzątająca przy usuwaniu komponentu wysyła oczekującą zmianę od razu, bez czekania na timer. Odpowiedź nie jest już potrzebna, więc błędy są ignorowane.
- **Zamknięcie karty lub odświeżenie** przy niezapisanych zmianach: zdarzenie `beforeunload` każe przeglądarce zapytać „Czy na pewno opuścić stronę?”. Nasłuch jest aktywny tylko wtedy, gdy są niezapisane zmiany.

### Status

```js
let status = 'saved';
if (error) {
    status = 'error';
} else if (isSaving) {
    status = 'saving';
} else if (isDirty) {
    status = 'unsaved';
} else if (!pageId) {
    status = 'preview';
}

return { status, pageId, error, ensurePageId };
```

Kolejność warunków to priorytet: błąd jest ważniejszy niż zapisywanie, a zapisywanie ważniejsze niż niezapisane zmiany. `preview` oznacza nową stronę, której jeszcze nie ma w bazie, bo użytkownik niczego nie zmienił.

## 11.6 `editorContext.js`: `ensurePageId` dla pól zdjęć

```js
export const EditorContext = createContext({ ensurePageId: async () => null });

export function useEditorContext() {
    return useContext(EditorContext);
}
```

Pole zdjęcia potrzebuje identyfikatora strony, bo zdjęcie trafia do katalogu strony w R2 (rozdz. [7.7](#77-routesuploadsjs-post-apiuploadspresign)). Pole może być głęboko w drzewie: `Editor → PageEdit → ListField → ImageField`. Kontekst pozwala mu pobrać `ensurePageId` bez przekazywania przez każdy poziom (tzw. prop drilling). Wartość domyślna sprawia, że pole działa też poza edytorem.

## 11.7 `PageEdit.jsx`: formularz z definicji

```jsx
export default function PageEdit({ fields, content, dispatch }) {
    const sections = [...new Set(fields.map((f) => f.section))];

    return (
        <div className="ed-sections">
            {sections.map((section, index) => (
                <details key={section} className="ed-section" open={index < 2}>
                    <summary className="ed-section-title">
                        <span>{section}</span>
                        <ChevronDown size="1.2em" />
                    </summary>

                    <div className="ed-section-body">
                        {fields
                            .filter((f) => f.section === section)
                            .map((field) => {
                                const FieldComponent = fieldTypes[field.type];
                                if (!FieldComponent) return null;

                                return (
                                    <FieldComponent
                                        key={field.path}
                                        label={field.label}
                                        type={field.type}
                                        field={field}
                                        value={getIn(content, field.path)}
                                        onChange={(value) =>
                                            dispatch({ type: 'set', path: field.path, value })
                                        }
                                    />
                                );
                            })}
                    </div>
                </details>
            ))}
        </div>
    );
}
```

1. `new Set(...)` daje listę unikalnych nazw sekcji w kolejności pierwszego wystąpienia.
2. Każda sekcja to element HTML `<details>`, czyli natywny rozwijany panel (akordeon) bez JavaScriptu. Pierwsze dwie sekcje są rozwinięte.
3. Dla każdego pola wybiera komponent z mapy `fieldTypes` według `type`. Nieznany typ jest pomijany.
4. Każde pole dostaje ten sam zestaw właściwości:
   - `label`: etykieta z definicji (po polsku),
   - `type`: typ pola (np. `TextField` rozróżnia `url` i `email`),
   - `field`: cała definicja pola (potrzebna listom, wyborom i presetom),
   - `value`: bieżąca wartość z treści (`getIn`),
   - `onChange`: funkcja, która zamienia nową wartość na akcję `set` z właściwą ścieżką.

Pola nie wiedzą nic o ścieżkach ani o reducerze. Dostają wartość i zgłaszają nową wartość. To czyni je prostymi i wielokrotnego użytku (np. `TextField` jest też używany wewnątrz listy).

## 11.8 Pola formularza (`fields/`)

`fieldTypes.js` to mapa `typ → komponent`:

```js
export default {
    text: TextField, url: TextField, email: TextField,
    textarea: TextareaField, color: ColorField, font: FontField,
    styledText: StyledTextField, image: ImageField, links: LinksField,
    list: ListField, presets: PresetField, choice: ChoiceField,
};
```

| Komponent | Co pokazuje | Szczegóły |
|---|---|---|
| `TextField` | Pole tekstowe | Dla `url` i `email` ustawia odpowiedni typ pola (klawiatura na telefonie, walidacja przeglądarki). Dla `url` pokazuje podpowiedź, gdy adres nie zaczyna się od `https://` |
| `TextareaField` | Pole wielowierszowe | 4 wiersze |
| `ColorField` | Próbnik koloru i zapis szesnastkowy | Natywne `<input type="color">` ukryte pod kolorowym kwadratem. Domyślnie `#000000` |
| `FontField` | Lista czcionek | Każda opcja jest napisana swoją czcionką, więc użytkownik widzi krój przed wyborem |
| `StyledTextField` | Tekst + czcionka + kolor + „przywróć” | Wartość to obiekt `{ text, font, color }`. `null` w czcionce lub kolorze oznacza „jak w motywie” |
| `ImageField` | Miniatura, pole adresu, „Wgraj”, „Usuń”, pasek postępu | Opis w 11.9 |
| `LinksField` | Lista par „nazwa + adres” | Dodawanie (nowy link zaczyna się od `https://`), usuwanie, podpowiedź o `https://` |
| `ListField` | Lista elementów do rozwinięcia | Opis niżej |
| `PresetField` | Karty presetów z próbką kolorów i czcionek | Opis niżej |
| `ChoiceField` | Przyciski jednokrotnego wyboru | `role="radiogroup"` i `aria-checked` dla czytników ekranu. Opcje i podpowiedź są wpisane po polsku w definicji pola |

Wszystkie zmiany w polach są niemutujące: `map`, `filter` i składnia `{ ...obj }` tworzą nowe tablice i obiekty.

### `ListField`

```js
const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    onChange(copy);
};

const addItem = () => {
    onChange([...items, emptyItem(itemFields)]);
};
```

- Każdy element listy to `<details>` z tytułem: wartość pierwszego pola elementu (np. nazwa dania) albo „Danie 3”, jeśli jest puste.
- Przyciski: w górę, w dół (zamiana miejscami przez destrukturyzację tablicy) i usuń. Wywołują `e.preventDefault()`, bo kliknięcie w `<summary>` domyślnie rozwijałoby i zwijało element.
- „Dodaj danie” dokleja element z pustymi wartościami wszystkich pól (`emptyItem`). Napis przycisku to `field.addLabel` z definicji, a gdy go nie ma, ogólne „Dodaj” z tłumaczeń (`field?.addLabel ?? t('editor.list.add')`). Tak samo nazwa elementu: `itemLabel` albo „Element”.
- Pola elementu mogą być tylko prostych typów: tekst, URL, e-mail, długi tekst i zdjęcie (np. zdjęcie w galerii Bistro albo w projekcie portfolio).
- Lista zawsze zgłasza **całą nową tablicę** pod ścieżką listy, np. `menu.items`.

### `PresetField`

```js
const COMPARED = ['primaryColor', 'backgroundColor', 'textColor', 'font', 'headingFont', 'radius'];

function matches(theme, preset) {
    return COMPARED.every((key) => preset.theme[key] === undefined || preset.theme[key] === theme?.[key]);
}
```

- Preset jest zaznaczony, jeśli wszystkie jego wartości zgadzają się z bieżącym motywem. Po ręcznej zmianie koloru żaden preset nie jest zaznaczony.
- Kliknięcie łączy preset z motywem: `onChange({ ...value, ...preset.theme })`. Nadpisane są kolory, czcionki i zaokrąglenia, a ustawienia animacji i efektu najechania zostają.

## 11.9 `ImageField.jsx`: wgrywanie zdjęć

```js
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_INPUT_BYTES = 15 * 1024 * 1024;
const MAX_WIDTH = 1600;

async function prepareImage(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const webp = await canvasToBlob(canvas, 'image/webp', 0.82);
    if (webp?.type === 'image/webp') {
        return webp;
    }
    return canvasToBlob(canvas, 'image/jpeg', 0.85);
}
```

**Przygotowanie zdjęcia w przeglądarce:**

1. Plik jest dekodowany do bitmapy (`createImageBitmap`).
2. Jeśli jest szerszy niż 1600 px, jest proporcjonalnie zmniejszany. `Math.min(1, ...)` nie powiększa małych zdjęć.
3. Bitmapa jest rysowana na niewidocznym płótnie (`canvas`) i zapisywana jako WebP w jakości 82%. Przeglądarki, które nie potrafią zapisać WebP (zwracają inny typ), dostają JPEG.

> **Dlaczego tak?** Zdjęcie z telefonu ma często 4000 px i kilka megabajtów. Po przetworzeniu ma 1600 px i zwykle kilkaset kilobajtów. Opublikowana strona ładuje się szybciej, a w R2 jest mniej danych. Przy okazji ponowne zakodowanie usuwa metadane EXIF, w tym współrzędne GPS miejsca zrobienia zdjęcia, co chroni prywatność użytkownika.

**Wysyłka:**

```js
const image = await prepareImage(file);
const pageId = await ensurePageId();
const { data } = await api.post('/uploads/presign', { pageId, contentType: image.type });

await axios.put(data.uploadUrl, image, {
    headers: { 'Content-Type': image.type },
    onUploadProgress: (e) => {
        setProgress(Math.round((e.loaded / (e.total ?? image.size)) * 100));
    }
});
onChange(data.publicUrl);
```

1. Sprawdza typ (JPG, PNG, WebP) i rozmiar (do 15 MB przed przetworzeniem).
2. Przygotowuje zdjęcie.
3. Upewnia się, że strona istnieje w bazie (`ensurePageId`).
4. Prosi backend o podpisany adres (`POST /api/uploads/presign`).
5. Wysyła plik **prosto do R2** metodą `PUT`. Używa zwykłego `axios`, a nie skonfigurowanego `api`, bo adres jest w innej domenie i nie może mieć przedrostka `/api` ani ciasteczek. Nagłówek `Content-Type` musi być taki sam jak w podpisie. `onUploadProgress` aktualizuje pasek postępu.
6. Wstawia publiczny adres zdjęcia do treści (`onChange`), co uruchamia zwykły autozapis.

Interfejs pola: miniatura, pole adresu (można wkleić link do zdjęcia z internetu), przycisk „Wgraj zdjęcie” (otwiera ukryte `<input type="file">`), „Usuń” i pasek postępu. Po wybraniu pliku wartość pola pliku jest czyszczona (`e.target.value = ''`), żeby ponowny wybór tego samego pliku też uruchomił wysyłkę.

## 11.10 `PreviewFrame.jsx`: podgląd w ramce

```jsx
export default function PreviewFrame({ css, children }) {
    const iframeRef = useRef(null);
    const [mountNode, setMountNode] = useState(null);

    function handleLoad() {
        const doc = iframeRef.current?.contentDocument;
        if (!doc) return;

        let style = doc.head.querySelector('#template-css');
        if (!style) {
            style = doc.createElement('style');
            style.id = 'template-css';
            doc.head.appendChild(style);
        }
        style.textContent = css ?? '';
        // ... link do czcionek Google, margines body, obsługa kliknięć w linki
        setMountNode(doc.body);
    }

    return (
        <iframe ref={iframeRef} title="Page preview" srcDoc={BLANK_DOCUMENT} onLoad={handleLoad} className="ed-iframe">
            {mountNode && createPortal(children, mountNode)}
        </iframe>
    );
}
```

1. Ramka startuje z pustym dokumentem HTML (`srcDoc`).
2. Po załadowaniu (`onLoad`) do jej `<head>` trafiają: znacznik `<style>` z CSS szablonu i link do czcionek Google.
3. `body` ramki staje się miejscem montażu, a **portal** (`createPortal`) rysuje w nim komponent szablonu.
4. Gdy zmieni się CSS (inny szablon), efekt podmienia zawartość znacznika `<style>`.

> **Dlaczego `<iframe>`?** Ramka to osobny dokument z własnymi stylami. CSS aplikacji nie psuje wyglądu szablonu, a CSS szablonu (np. reguły dla `body` czy `h1`) nie psuje aplikacji. Zapytania `@media` w ramce reagują na **szerokość ramki**, a nie okna, więc podgląd telefonu (390 px) pokazuje prawdziwy układ mobilny strony.

> **Dlaczego portal, a nie osobna aplikacja w ramce?** Portal zostawia szablon w tym samym drzewie Reacta co edytor. Każda zmiana treści od razu przerysowuje podgląd, bez przesyłania wiadomości między dokumentami.

Obsługa zdarzeń w ramce:

- **Kliknięcie linku `#sekcja`** płynnie przewija do sekcji w ramce. Bez tego przeglądarka spróbowałaby przejść pod adres w ramce.
- **Kliknięcie linku zewnętrznego** otwiera go w nowej karcie, więc podgląd nie „ucieka” na inną stronę.

## 11.11 `PublishModal.jsx`: okno publikacji

### Propozycja adresu: `slugify`

```js
function slugify(text) {
    return text
        .toLowerCase()
        .replaceAll('ł', 'l')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40)
        .replace(/-+$/, '');
}
```

Zamienia tytuł na adres zgodny z regułami backendu. Przykład: „Bistro Pod Lipą – Łódź” daje `bistro-pod-lipa-lodz`.

1. Małe litery.
2. `ł` → `l` ręcznie, bo `ł` to osobna litera, a nie `l` ze znakiem diakrytycznym, i krok 3 jej nie zmieni.
3. `normalize('NFD')` rozkłada litery z ogonkami na literę i osobny znak ogonka (`ą` = `a` + ogonek). Wyrażenie usuwa te znaki: to zakres U+0300–U+036F (znaki łączące), zapisany w kodzie dosłownie.
4. Każdy ciąg znaków innych niż litery i cyfry zamienia na jeden myślnik.
5. Usuwa myślniki z początku i końca, skraca do 40 znaków i ponownie usuwa myślnik z końca, jeśli cięcie wypadło na nim.

### Sprawdzanie dostępności adresu

```js
useEffect(() => {
    if (!slug) return;
    let ignore = false;
    const timer = setTimeout(() => {
        api.get('/slugs/check', { params: { slug, pageId } })
            .then((response) => { if (!ignore) setCheckResult({ slug, ...response.data }); })
            .catch((err) => {
                if (!ignore) setCheckResult({ slug, available: false, message: getErrorMessage(err) });
            });
    }, CHECK_DELAY);
    return () => {
        ignore = true;
        clearTimeout(timer);
    };
}, [slug, pageId]);

const check = checkResult?.slug === slug ? checkResult : null;
const canPublish = Boolean(check?.available) && !isBusy;
```

- Sprawdzenie odbywa się 400 ms po ostatnim naciśnięciu klawisza (debounce, jak w autozapisie).
- Flaga `ignore` odrzuca odpowiedzi dla poprzednich wartości.
- Wynik zapamiętuje, dla jakiego adresu powstał. `check` jest ważny tylko wtedy, gdy dotyczy **bieżącego** adresu. Inaczej przez chwilę mógłby być widoczny wynik „dostępny” dla poprzedniej wartości i użytkownik mógłby kliknąć „Opublikuj”.
- Komunikaty („Ten adres jest wolny.”, „Sprawdzanie…”, komunikat błędu z backendu, zawsze po polsku) są w elemencie z `aria-live="polite"`, więc czytnik ekranu je odczyta.

### Publikacja i wyłączenie

```js
async function publish() {
    const wasLive = publication.status;
    setIsBusy(true);
    setError('');
    setNotice('');
    setIsPlanLimit(false);
    try {
        const response = await api.post(`/pages/${pageId}/publish`, { slug });
        onChange(response.data.page);
        setNotice(wasLive ? t('editor.publishModal.updatedNotice') : t('editor.publishModal.liveNotice'));
    } catch (err) {
        setError(getErrorMessage(err));
        setIsPlanLimit(err.response?.data?.code === 'PLAN_LIMIT');
    } finally {
        setIsBusy(false);
    }
}
```

- `isBusy` blokuje przyciski na czas żądania, więc podwójne kliknięcie nie wyśle dwóch publikacji. `wasLive` zapamiętuje stan sprzed żądania, żeby wybrać komunikat: „opublikowana” albo „zaktualizowana”.
- Po sukcesie `onChange` aktualizuje stan publikacji w edytorze (plakietka „Opublikowana”, przycisk „Aktualizuj”), a okno pokazuje komunikat sukcesu i link do strony.
- Przy błędzie limitu planu (`code: 'PLAN_LIMIT'`) obok komunikatu pojawia się link „Zobacz plany” do `/account?tab=plan`.
- `unpublish()` działa tak samo i wywołuje `POST /unpublish`.

Pozostałe zachowania: Escape i kliknięcie w tło zamykają okno, przewijanie strony pod oknem jest zablokowane na czas otwarcia (`overflow: hidden` na `<body>`, potem przywracane), pole adresu zamienia wpisywane litery na małe i ma limit 40 znaków, a przed polem widać domenę (`pg-craft.com/`).

## 11.12 `editor.css`: układ

- Na początku pliku jest blok `:root` ze zmiennymi `--ui-*`: jasne, ciepłe tło (`--ui-bg: #fffaf2`), kolor tekstu, pomarańczowy akcent (`--ui-accent: #f3722c`), kolory komunikatów, czcionka Onest. Edytor ma własny zestaw kolorów, niezależny od ciemnej części publicznej (rozdz. [9.10](#910-jak-zorganizowane-są-style)). Wszystkie klasy mają przedrostek `ed-`.
- Aktywny przycisk w przełącznikach (komputer/telefon, a na telefonie formularz/podgląd) ma klasę `active`: białe tło (`--ui-surface`), cienką obwódkę i ciemniejszy tekst.
- Na szerokim ekranie edytor to siatka CSS: pasek górny na całą szerokość (60 px), pod nim panel formularza (380 px) i obszar podglądu (reszta).
- Ramka podglądu ma 100% szerokości (komputer) albo 390 px (telefon).
- Poniżej 900 px układ się zagęszcza, a poniżej 760 px formularz i podgląd są pokazywane na przemian. Decyduje atrybut `data-pane` na głównym elemencie, przełączany przyciskami na dole ekranu.
- Przy „ogranicz ruch” animacje są wyłączone.

# 12. Strona główna, logowanie, galeria i panel konta

Wszystkie widoki z tego rozdziału są rysowane wewnątrz `AppLayout` (nawigacja i stopka, rozdz. [9.7](#97-srcassetscomponentsapplayoutjsx-nawigacja-i-stopka)) i używają klas wspólnych z `index.css` (rozdz. [9.10](#910-jak-zorganizowane-są-style)). Teksty pobierają przez `useLang()`.

## 12.1 `src/pages/home/Home.jsx`: strona główna (`/`)

Strona główna przedstawia aplikację i prowadzi do rejestracji. Ma pięć sekcji, każda z małą etykietą, tytułem z gradientowym fragmentem i krótkim opisem:

| Sekcja | Co pokazuje | Skąd dane |
|---|---|---|
| Hero | Plakietka z zieloną kropką, tytuł „Twórz ładne strony. Publikuj w kilka minut.”, opis, dwa przyciski, trzy liczby | Liczba szablonów i planów z API, liczba języków wpisana na stałe (2) |
| Edytor | Zrzut ekranu edytora z zieloną poświatą | Plik `public/home/editor.webp` |
| Szablony | Filtry kategorii i karty szablonów ze zdjęciem i kolorową plakietką kategorii | `GET /api/templates` |
| Panel konta | Zrzut ekranu panelu konta z fioletową poświatą | Plik `public/home/account.webp` |
| Cennik (`id="pricing"`) | Trzy karty planów: cena, limit stron, lista cech, przycisk | `GET /api/plans` i teksty `pricing.*` z tłumaczeń |

Wygląd pochodzi z pierwszej wersji strony głównej projektu (commit `de34aa3`, lipiec 2026): ciemne tło z gradientem, tekst gradientowy, zielone przyciski, fioletowy filtr aktywny, karty planów w kolorach pomarańczowym i fioletowym. Zmyślone liczby i obrazki z tamtej wersji zastąpiono prawdziwymi danymi.

### Dane

```js
const [plans, setPlans] = useState([]);
const [templates, setTemplates] = useState([]);
const [category, setCategory] = useState('all');

useEffect(() => {
    api.get('/plans').then((response) => setPlans(response.data)).catch(() => setPlans([]));
    api.get('/templates').then((response) => setTemplates(response.data)).catch(() => setTemplates([]));
}, []);
```

- Dwa żądania wysyłane jednocześnie po pierwszym narysowaniu. Pusta tablica zależności `[]` oznacza, że efekt wykona się tylko raz.
- Przy błędzie strona dostaje puste listy, więc pokaże się bez kart, ale się nie wysypie. Strona główna to wizytówka, więc komunikat o błędzie nie jest tu potrzebny.
- Stan startowy to puste tablice, a nie `null`, więc kod niżej może od razu robić `.map()` i `.length`.

### Filtry kategorii

```js
const categories = ['all', ...new Set(templates.map((item) => item.category))];
const visible = templates.filter((item) => category === 'all' || item.category === category);
```

- `new Set(...)` usuwa powtórzenia, więc z kategorii pięciu szablonów zostaje lista unikalnych, a na początek trafia „Wszystkie”.
- `visible` to szablony z wybranej kategorii. Te listy nie są zapisane w stanie, tylko liczone przy każdym rysowaniu z `templates` i `category`. Nie da się wtedy zapomnieć ich zaktualizować.
- Nazwy kategorii (`portfolio` → „Portfolio”, `food` → „Gastronomia”) są w tłumaczeniach pod `gallery.categories`.

```jsx
{visible.map((template, index) => (
    <Link key={template.id} to="/templates" className="example">
        <img src={template.thumbnail_url} alt="" width="1280" height="800" loading="lazy" />
        <p>{template.name}</p>
        <span className={`tag ${TAG_COLORS[index % TAG_COLORS.length]}`}>
            {t(`gallery.categories.${template.category}`)}
        </span>
    </Link>
))}
```

- Kolor plakietki wynika z pozycji karty: `index % 5` wybiera kolejno zielony, fioletowy, pomarańczowy, błękitny, żółty (stała `TAG_COLORS`).
- `width` i `height` na obrazku pozwalają przeglądarce zarezerwować miejsce przed pobraniem zdjęcia, więc strona nie „skacze”. `loading="lazy"` pobiera zdjęcie dopiero, gdy jest blisko ekranu.
- Kliknięcie karty prowadzi do galerii, gdzie można wybrać szablon.

### Cennik

```jsx
{plans.map((plan, index) => {
    const color = PLAN_COLORS[index] ?? '';
    const features = t(`pricing.${plan.name}`);
    const isLast = index === plans.length - 1;
    return (
        <div key={plan.id} className={`price-card ${color}`}>
            <div className="price-card-head">
                <h3>{planLabel(plan.name)}</h3>
                <span className="circle">{plan.max_active_pages}</span>
            </div>
            <p className="price">
                {formatPrice(plan.price_cents)} <span>{t('plans.perMonth')}</span>
            </p>
            <p className="note">{t('home.pricing.pages', { count: plan.max_active_pages })}</p>
            {/* lista cech z ikoną Check */}
            <Link to={planLink(plan)} className={isLast ? 'btn btn-purple' : 'btn btn-outline'}>
                {t('home.choose')}
            </Link>
        </div>
    );
})}
```

- Plany przychodzą z API posortowane po cenie, więc kolory z `PLAN_COLORS = ['', 'orange', 'purple']` trafiają kolejno do Free, Basic i Pro. Ostatni (najdroższy) dostaje wyróżniony fioletowy przycisk.
- Kółko w nagłówku karty pokazuje liczbę stron do opublikowania, a cena jest formatowana przez `formatPrice` (rozdz. [12.8](#128-formatjs-formatowanie-dat-cen-i-nazw-planów)).
- `t('pricing.basic')` zwraca **tablicę** cech, rysowaną jako lista z ikoną `Check` z biblioteki lucide-react.

```js
function planLink(plan) {
    const target = plan.price_cents === 0 ? '/templates' : '/account?tab=plan';
    return user ? target : `/register?next=${encodeURIComponent(target)}`;
}
```

Przycisk planu darmowego prowadzi do galerii, a płatnego do zakładki Plan w panelu konta. Gość najpierw trafia na rejestrację z parametrem `next`, więc po założeniu konta wraca dokładnie tam.

### Przewinięcie do cennika

```js
useEffect(() => {
    if (location.hash === '#pricing' && plans.length > 0) {
        document.getElementById('pricing').scrollIntoView();
    }
}, [location.hash, plans]);
```

Link „Cennik” w stopce prowadzi do `/#pricing`. React Router zmienia adres, ale sam nie przewija do kotwicy, a na dodatek karty planów pojawiają się dopiero po odpowiedzi z API. Efekt czeka więc, aż plany będą pobrane, i dopiero wtedy przewija do sekcji o `id="pricing"`.

## 12.2 `src/pages/auth/AuthPage.jsx`: logowanie i rejestracja

Jeden komponent obsługuje dwie trasy: `/login` (`mode="login"`) i `/register` (`mode="register"`). Wygląd to karta z gradientową ramką (`auth.css`), wzięta z okna logowania z pierwszej wersji projektu.

```js
export default function AuthPage({ mode }) {
    const isLogin = mode === 'login';
    const { user, login } = useAuth();
    const { t } = useLang();
    const [searchParams] = useSearchParams();
    const [form, setForm] = useState({ name: '', surname: '', email: '', password: '', rememberMe: false });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const next = safePath(searchParams.get('next'));
    const destination = next ?? (isLogin ? '/account' : '/templates');
    const switchQuery = next ? `?next=${encodeURIComponent(next)}` : '';

    if (user) {
        return <Navigate to={destination} replace />;
    }
    // ...
}
```

- **Jeden obiekt stanu formularza** zamiast pięciu osobnych `useState`. Funkcja `update` obsługuje wszystkie pola:

```js
function update(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
}
```

  Każde pole ma atrybut `name` równy kluczowi w obiekcie (`name="email"`), a zapis `[name]: ...` ustawia klucz o tej nazwie. Dla pola wyboru („Nie wylogowuj mnie”) wartością jest `checked`, a nie `value`.

- **Przekierowanie po zalogowaniu.** Gdy `user` jest ustawiony, komponent zamiast formularza zwraca `<Navigate>`. Dzieje się tak w dwóch sytuacjach: zalogowany użytkownik wszedł na `/login` (od razu idzie dalej) albo właśnie się zalogował (`login()` zmienia `user` i komponent rysuje się na nowo). Dzięki temu przekierowanie jest w jednym miejscu.
- **`destination`**: adres z `next` (sprawdzony przez `safePath`, rozdz. [9.5](#95-logowanie-po-stronie-frontendu)) albo domyślnie `/account` po logowaniu i `/templates` po rejestracji, bo nowy użytkownik zaczyna od wyboru szablonu.
- **`switchQuery`**: link „Załóż konto” / „Zaloguj się” pod formularzem przenosi parametr `next`, więc użytkownik, który przyszedł z galerii, nie zgubi wybranego szablonu, gdy zmieni zdanie co do logowania.

```js
async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
        const response = isLogin
            ? await api.post('/auth/login', { email: form.email, password: form.password, rememberMe: form.rememberMe })
            : await api.post('/auth/register', { name: form.name, surname: form.surname, email: form.email, password: form.password });
        login(response.data.user);
    } catch (err) {
        setError(getErrorMessage(err));
        setLoading(false);
    }
}
```

- `event.preventDefault()` blokuje domyślne wysłanie formularza przez przeglądarkę (przeładowanie strony).
- W zależności od trybu wysyła logowanie albo rejestrację. Backend w obu przypadkach od razu tworzy sesję, więc po rejestracji użytkownik jest zalogowany.
- Po sukcesie `login()` zapisuje użytkownika w `AuthContext`, a przekierowanie robi opisany wyżej `<Navigate>`. `loading` nie jest wtedy zerowany, bo komponent i tak znika.
- Przy błędzie komunikat z backendu (np. „Nieprawidłowy email lub hasło.”) pojawia się nad przyciskiem.
- Przeglądarka sama sprawdza pola przed wysłaniem: `required`, `type="email"`, `minLength={8}` dla hasła przy rejestracji. Atrybuty `autoComplete` (`current-password`, `new-password`, `given-name`) pozwalają menedżerom haseł poprawnie podpowiadać i zapisywać dane.

## 12.3 `TemplateGallery.jsx`: galeria (`/templates`)

Galeria jest publiczna: może ją oglądać każdy, a logowanie jest potrzebne dopiero przy wyborze szablonu.

```js
useEffect(() => {
    let ignore = false;
    api.get('/templates')
        .then((response) => {
            if (!ignore) setTemplates(response.data.filter((item) => getTemplate(item.component_key)));
        })
        .catch((err) => {
            if (!ignore) setError(getErrorMessage(err));
        });
    return () => { ignore = true; };
}, []);
```

- Lista szablonów przychodzi z bazy (nazwa, kategoria, adres zdjęcia, `component_key`). Filtr `getTemplate(...)` odrzuca szablony, które są w bazie, ale nie mają kodu w tej wersji frontendu. Galeria nie pokaże więc szablonu, którego edytor nie umiałby otworzyć.
- `templates` startuje jako `null`, co odróżnia „jeszcze się ładuje” (napis „Ładowanie…”) od „pusta lista”.
- Flaga `ignore` odrzuca spóźnioną odpowiedź, jeśli użytkownik zdążył opuścić stronę (rozdz. [11.2](#112-editorpagejsx-przygotowanie-strony)).

Filtry działają tak samo jak na stronie głównej (`categories` i `visible`, rozdz. [12.1](#121-srcpageshomehomejsx-strona-główna-)). Karta ma zdjęcie szablonu, nazwę, kolorową plakietkę kategorii i przycisk „Użyj szablonu”.

```js
function chooseTemplate(templateKey) {
    const target = `/editor/new/${templateKey}`;
    navigate(user ? target : `/register?next=${encodeURIComponent(target)}`);
}
```

Zalogowany użytkownik od razu przechodzi do edytora z wybranym szablonem. Gość trafia na rejestrację z `next=/editor/new/bistro`, a po założeniu konta `AuthPage` przenosi go prosto do edytora, więc nie musi szukać szablonu drugi raz.

## 12.4 `Account.jsx`: panel konta (`/account`)

### Zakładka w adresie URL

```js
const TABS = ['pages', 'plan', 'settings'];

const [searchParams, setSearchParams] = useSearchParams();
const requestedTab = searchParams.get('tab');
const activeTab = TABS.includes(requestedTab) ? requestedTab : 'pages';
```

Aktywna zakładka (Moje strony, Plan i płatności, Ustawienia) jest zapisana w adresie: `/account?tab=plan`. Nieznana wartość daje zakładkę „Moje strony”. Kliknięcie zakładki wywołuje `setSearchParams({ tab })`, co zmienia adres i rysuje panel na nowo.

> **Dlaczego tak?** Do konkretnej zakładki można przejść linkiem. Stripe wraca na `/account?tab=plan&checkout=success`, link „Zobacz plany” z okna publikacji i przycisk planu na stronie głównej prowadzą do `?tab=plan`, a przyciski „wstecz” i „dalej” przeglądarki przełączają zakładki.

### Dane konta i ponowne ładowanie

```js
useEffect(() => {
    let ignore = false;
    api.get('/account')
        .then((response) => { if (!ignore) setAccount(response.data); })
        .catch((err) => { if (!ignore) setError(getErrorMessage(err)); });
    return () => { ignore = true; };
}, [reloadKey]);

const reloadAccount = useCallback(() => setReloadKey((key) => key + 1), []);
```

- Jedno żądanie `GET /api/account` daje dane wszystkich zakładek (rozdz. [7.3](#73-routesaccountjs-apiaccount)).
- **Wzorzec `reloadKey`**: licznik w stanie jest zależnością efektu. Zwiększenie licznika uruchamia efekt ponownie i dane są pobierane od nowa. `reloadAccount` trafia do zakładki Plan, która wywołuje go po każdej zmianie subskrypcji.
- **`useCallback`** sprawia, że `reloadAccount` jest tą samą funkcją przy każdym rysowaniu. Zakładka Plan ma ją w zależnościach swojego efektu, więc nowa funkcja przy każdym rysowaniu uruchamiałaby ten efekt w kółko.
- **`handleUserUpdated`** po zmianie imienia lub e-maila aktualizuje dane w panelu i w `AuthContext` (`login(...)`), żeby nawigacja od razu znała nowe dane.

Panel ma nagłówek „Cześć, {imię}” z e-mailem i datą dołączenia, plakietkę z nazwą planu, rząd przycisków zakładek (aktywny podkreślony zieloną linią) i treść aktywnej zakładki. Każda zakładka dostaje tylko potrzebne jej dane (`usage`, `subscription`, `user`).

## 12.5 `PagesTab.jsx`: zakładka Moje strony

```js
const published = pages ? pages.filter((p) => p.status).length : usage.published;
const drafts = pages ? pages.filter((p) => !p.status).length : usage.drafts;
const expiring = pages ? pages.filter((p) => p.pending_deletion_at).length : 0;
```

- Pobiera listę stron (`GET /api/pages/my-projects`).
- **Liczniki**: dopóki lista się ładuje (`pages === null`), liczby pochodzą z `usage` (dane konta), a potem z samej listy. Liczby nie migają, a po usunięciu strony od razu się zgadzają.
- **`UsageCard`**: dwie karty „Opublikowane strony: X z Y” i „Szkice: X z 5” z paskiem postępu. Szerokość paska to procent wykorzystania (`Math.min(100, ...)` nie pozwala mu wyjść poza kartę, a przy limicie 0 pasek jest pusty). Przy limicie publikacji 0 karta podpowiada „Zmień plan na płatny, żeby opublikować stronę.”
- **Ostrzeżenie o szkicach do usunięcia**: gdy któryś szkic ma `pending_deletion_at`, pojawia się czerwony komunikat z liczbą takich szkiców i linkiem do zmiany planu.
- **Wiersz strony**: zdjęcie szablonu, tytuł, adres (`pg-craft.com/slug` albo „Bez adresu”), plakietka „Opublikowana” (zielona) / „Szkic” albo „Usunięcie {data}” (czerwona), data ostatniej zmiany oraz przyciski „Edytuj” (do `/editor/{id}`) i „Usuń”.
- Pusta lista pokazuje kartę „Nie masz jeszcze żadnej strony”. Przycisk „Nowa strona” w nagłówku zakładki prowadzi do galerii.

```js
async function deletePage(page) {
    if (!window.confirm(t('account.pages.confirmDelete', { title: page.title }))) {
        return;
    }
    try {
        await api.delete(`/pages/${page.id}`);
        setPages((current) => current.filter((p) => p.id !== page.id));
    } catch (err) {
        setError(getErrorMessage(err));
    }
}
```

Po potwierdzeniu w oknie przeglądarki wysyła `DELETE` i usuwa stronę z lokalnej listy bez ponownego pobierania. Zapis `setPages((current) => ...)` (funkcja zamiast wartości) bierze zawsze najnowszy stan listy.

## 12.6 `PlanTab.jsx`: zakładka Plan i płatności

Najbardziej rozbudowana zakładka: pokazuje bieżący plan, karty wszystkich planów i obsługuje wszystkie operacje płatności.

| Stan | Znaczenie |
|---|---|
| `plans` | Plany z `GET /api/plans` (prawdziwe ceny i limity z bazy) |
| `error`, `notice`, `invoiceUrl` | Komunikat błędu, komunikat sukcesu i adres faktury do potwierdzenia płatności (przy odpowiedzi 402) |
| `busy` | Trwa operacja, więc przyciski są wyłączone |

Wartości wyliczane z danych konta: `isEnding` (subskrypcja ma datę końca, bo została anulowana) i `scheduled` (zaplanowane obniżenie planu).

### Powrót ze Stripe

```js
const returnedFrom = searchParams.get('checkout') ?? (searchParams.get('portal') ? 'portal' : null);

useEffect(() => {
    if (!returnedFrom) return;
    api.post('/billing/sync')
        .then(() => {
            setNotice(RETURN_NOTICES.includes(returnedFrom) ? t(`account.plan.notices.${returnedFrom}`) : '');
            setSearchParams({ tab: 'plan' }, { replace: true });
            onChange();
        })
        .catch((err) => setError(getErrorMessage(err)));
}, [returnedFrom, setSearchParams, onChange, t]);
```

Po powrocie z płatności (`?checkout=success` lub `cancel`) albo z panelu Stripe (`?portal=return`):

1. Wywołuje synchronizację (`POST /api/billing/sync`), żeby nie czekać na webhook.
2. Pokazuje komunikat, np. „Płatność przyjęta. Twój plan jest aktywny.” albo „Płatność została anulowana. Nic nie pobraliśmy.”
3. Czyści parametry z adresu (`replace: true`, bez nowego wpisu w historii), żeby odświeżenie strony nie powtarzało komunikatu.
4. Przeładowuje dane konta (`onChange`).

### Wspólna obsługa operacji: `run`

```js
async function run(action) {
    setBusy(true);
    setError('');
    setNotice('');
    setInvoiceUrl(null);
    try {
        await action();
    } catch (err) {
        setError(getErrorMessage(err));
        setInvoiceUrl(err.response?.data?.invoiceUrl ?? null);
    } finally {
        setBusy(false);
    }
}
```

Każda operacja (zakup, zmiana planu, cofnięcie zmiany, otwarcie panelu Stripe) idzie przez `run`. Funkcja czyści stare komunikaty, blokuje przyciski i obsługuje błąd w jednym miejscu. Przy odpowiedzi 402 zapamiętuje adres faktury, a pod komunikatem błędu pojawia się link „Potwierdź płatność”.

`openStripe(path, body)` wysyła żądanie przez `run` i przenosi przeglądarkę pod zwrócony adres (`window.location.assign`), czyli na stronę płatności albo panel klienta Stripe.

### Decyzja po kliknięciu planu

```js
function choose(plan) {
    if (!subscription) {
        openStripe('/billing/checkout', { plan: plan.name });
    } else if (plan.price_cents === 0 || isEnding) {
        openStripe('/billing/portal');
    } else {
        changePlan(plan);
    }
}
```

| Sytuacja | Co się dzieje |
|---|---|
| Brak subskrypcji, klik w Basic lub Pro | Checkout Stripe (pierwszy zakup) |
| Jest subskrypcja, klik w Free | Panel Stripe, gdzie można anulować subskrypcję |
| Subskrypcja kończy się (anulowana) | Panel Stripe, gdzie można ją wznowić |
| Jest aktywna subskrypcja, klik w inny płatny plan | `changePlan`: `PUT /api/billing/subscription` |

```js
function changePlan(plan) {
    const lost = usage.published - plan.max_active_pages;
    if (lost > 0 && !window.confirm(t('account.plan.confirmLimit', {
        date: formatDate(subscription.current_period_end),
        limit: plan.max_active_pages,
        lost,
    }))) {
        return;
    }
    run(async () => {
        const response = await api.put('/billing/subscription', { plan: plan.name });
        setNotice(response.data.scheduled
            ? t('account.plan.notices.scheduled', { date: formatDate(subscription.current_period_end) })
            : t('account.plan.notices.updated'));
        onChange();
    });
}
```

- Jeśli po zmianie użytkownik miałby za dużo opublikowanych stron (`lost > 0`), najpierw pyta: „Od {data} limit opublikowanych stron wyniesie 1. Część stron (2) wróci wtedy do szkiców. Kontynuować?”.
- Odpowiedź backendu mówi, czy zmiana jest od razu, czy zaplanowana (`scheduled`), i od tego zależy komunikat.

### Napisy na przyciskach planów

```js
function buttonLabel(plan) {
    if (plan.name === currentPlan.name) return t('account.plan.buttons.current');
    if (subscription && plan.price_cents === 0) return t('account.plan.buttons.cancel');
    if (isEnding) return t('account.plan.buttons.resume');
    return plan.price_cents > currentPlan.price_cents ? t('account.plan.buttons.upgrade') : t('account.plan.buttons.downgrade');
}
```

Kolejno: „Obecny plan” (przycisk wyłączony), „Anuluj w płatnościach”, „Wznów w płatnościach”, „Przejdź wyżej” albo „Przejdź niżej”. Przycisk planu darmowego jest też wyłączony, gdy obniżenie jest już zaplanowane.

### Pozostałe elementy

- Karta bieżącego planu: nazwa i cena, „Limit opublikowanych stron: X. Wykorzystane: Y.” albo „Tylko szkice…”, data odnowienia lub końca.
- Komunikat o zaplanowanej zmianie z przyciskiem „Cofnij zmianę” (`DELETE /api/billing/scheduled-change`).
- Komunikat o kończącej się subskrypcji i ostrzeżenie o nieudanej płatności (status `past_due`).
- Przycisk „Zarządzaj płatnościami” (panel Stripe), widoczny tylko dla osób, które mają subskrypcję.

## 12.7 `SettingsTab.jsx`: zakładka Ustawienia

### Hook `useSubmit`

```js
function useSubmit() {
    const [isLoading, setIsLoading] = useState(false);
    const [status, setStatus] = useState(null);

    async function run(request, successText) {
        setStatus(null);
        setIsLoading(true);
        try {
            const response = await request();
            setStatus({ type: 'success', text: successText || response.data.message });
            return response;
        } catch (err) {
            setStatus({ type: 'error', text: getErrorMessage(err) });
            return null;
        } finally {
            setIsLoading(false);
        }
    }

    return { isLoading, status, setStatus, run };
}
```

Własny hook ze wspólną logiką czterech formularzy: stan wysyłania, komunikat sukcesu lub błędu, zwrócenie odpowiedzi (albo `null` przy błędzie). Każdy formularz ma własny egzemplarz hooka, więc ich komunikaty są niezależne. `FormMessage` wyświetla komunikat w kolorze zależnym od `type` (klasa `message-success` albo `message-error`).

### Formularze

| Formularz | Pola | Po sukcesie |
|---|---|---|
| `ProfileForm` | imię, nazwisko | Aktualizuje dane w panelu i nawigacji (`onUserUpdated`) |
| `EmailForm` | nowy e-mail, obecne hasło | Jak wyżej i czyści pola |
| `PasswordForm` | obecne hasło, nowe hasło, powtórzenie | Czyści pola. Niezgodne powtórzenie jest zgłaszane od razu, bez wysyłania żądania (`setStatus` z błędem) |
| `DeleteAccount` | hasło, pole wyboru „Rozumiem, że moje strony zostaną trwale usunięte.” | Wylogowanie i przejście na stronę główną |

### Usunięcie konta

```js
async function handleDelete(e) {
    e.preventDefault();
    const response = await run(() => api.delete('/account', { data: { password } }));
    if (response) {
        await logout();
        navigate('/', { replace: true });
    }
}
```

- Przycisk „Usuń konto” jest wyłączony, dopóki użytkownik nie zaznaczy pola potwierdzenia (`disabled={!confirmed || isLoading}`). To zabezpieczenie przed przypadkowym kliknięciem, a hasło chroni przed kimś przy cudzym komputerze.
- `axios.delete` nie ma osobnego parametru na treść, więc hasło trafia w opcji `data`.
- Po usunięciu konta sesja na serwerze już nie istnieje, ale `logout()` czyści stan w `AuthContext`. `replace: true` sprawia, że „wstecz” nie wróci do panelu usuniętego konta.

## 12.8 `format.js`: formatowanie dat, cen i nazw planów

```js
export function formatDate(value) {
    if (!value) return '';
    return new Date(value).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'pl-PL', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

export function formatPrice(cents) {
    return new Intl.NumberFormat('pl-PL', {
        style: 'currency',
        currency: 'PLN',
        maximumFractionDigits: cents % 100 === 0 ? 0 : 2,
    }).format(cents / 100);
}

export function planLabel(name) {
    return t(`plans.${name}`);
}
```

- **`formatDate`** zamienia datę z API na tekst w języku interfejsu: „15 sty 2027” po polsku, „15 Jan 2027” po angielsku.
- **`formatPrice`**: ceny są w bazie w groszach (liczba całkowita, bez błędów zaokrągleń typu `0.1 + 0.2`). Funkcja dzieli przez 100 i formatuje jako złotówki. Pełne kwoty są bez części dziesiętnej („9 zł”), a niepełne z dwiema cyframi („9,50 zł”). Format jest zawsze polski, bo cena jest w złotówkach.
- **`planLabel`** zamienia nazwę planu z bazy (`free`, `basic`, `pro`) na nazwę do wyświetlenia („Darmowy”, „Basic”, „Pro”).

Te funkcje nie są komponentami, więc używają `t` i `getLang` bezpośrednio z modułu tłumaczeń (rozdz. [9.9](#99-dwujęzyczność-srclang)).

# 13. Procesy od początku do końca

Poprzednie rozdziały opisywały pliki osobno. Ten rozdział śledzi najważniejsze procesy przez wszystkie warstwy: frontend, backend, bazę i usługi zewnętrzne.

## 13.1 Publikacja strony i SSR

### Skąd backend ma kod szablonów

```text
frontend/frontend/src/ssr/renderPage.jsx  ─┐
src/pages/templates/** (definicje, komponenty, CSS)   ├─ vite build --ssr ─►  backend/ssr/renderPage.cjs
react, react-dom/server                              ─┘   (jeden plik CommonJS, wszystko w środku)
```

Polecenie `npm run build:ssr` kompiluje funkcję `renderPage`, wszystkie szablony i Reacta do jednego pliku `backend/ssr/renderPage.cjs`. Backend wczytuje go przez `require` w `src/render.js` (rozdz. [7.10](#710-backendsrcrenderjs-wywołanie-paczki-ssr)). Na produkcji robi to Dockerfile w etapie budowania frontendu (rozdz. [14.2](#142-dockerfile-trzy-etapy-budowania)).

### `src/ssr/renderPage.jsx`

```jsx
function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function collectFonts(value, found) {
    if (Array.isArray(value)) {
        value.forEach((item) => collectFonts(item, found));
    } else if (value && typeof value === 'object') {
        for (const [key, item] of Object.entries(value)) {
            if ((key === 'font' || key === 'headingFont') && typeof item === 'string') {
                found.add(item);
            } else {
                collectFonts(item, found);
            }
        }
    }
    return found;
}

export function renderPage({ templateKey, content, title }) {
    const template = getTemplate(templateKey);
    if (!template) {
        throw new Error(`Unknown template: ${templateKey}`);
    }

    const data = withDefaults(template.defaultContent, content);
    const Template = template.component;
    const body = renderToStaticMarkup(<Template content={data} />);

    const seo = data.seo ?? {};
    const pageTitle = seo.title || title || template.name;
    const meta = [
        `<title>${escapeHtml(pageTitle)}</title>`,
        `<meta property="og:title" content="${escapeHtml(pageTitle)}">`,
        '<meta property="og:type" content="website">',
    ];
    if (seo.description) {
        meta.push(`<meta name="description" content="${escapeHtml(seo.description)}">`);
        meta.push(`<meta property="og:description" content="${escapeHtml(seo.description)}">`);
    }
    if (seo.image) {
        meta.push(`<meta property="og:image" content="${escapeHtml(seo.image)}">`);
    }

    return [
        '<!DOCTYPE html>',
        '<html lang="pl">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        ...meta,
        fontsLink(data),
        `<style>body{margin:0}${template.css}</style>`,
        '</head>',
        `<body>${body}</body>`,
        '</html>',
    ].join('\n');
}
```

Krok po kroku:

1. **Szablon** jest pobierany z tego samego rejestru co w edytorze. Nieznany klucz to błąd.
2. **`withDefaults`** uzupełnia treść wartościami domyślnymi, dokładnie jak w edytorze, więc strona wygląda jak podgląd.
3. **`renderToStaticMarkup`** zamienia komponent na tekst HTML. W odróżnieniu od `renderToString` nie dodaje znaczników potrzebnych Reactowi do „ożywienia” strony w przeglądarce (hydracji). Strona nie będzie miała JavaScriptu, więc są zbędne.
4. **Tytuł** strony to tytuł SEO, a jeśli jest pusty, tytuł strony z edytora albo nazwa szablonu.
5. **Znaczniki meta**: `<title>`, opis dla wyszukiwarek oraz znaczniki Open Graph (`og:title`, `og:description`, `og:image`), z których Facebook, Messenger czy Slack biorą tytuł, opis i obrazek podglądu linku.
6. **Czcionki**: `collectFonts` przechodzi rekurencyjnie przez całą treść i zbiera wartości pól `font` i `headingFont` (czcionki motywu i czcionki ustawione w polach `styledText`). `fontsLink` buduje link do Google Fonts **tylko z tymi czcionkami**, więc strona nie pobiera dwunastu krojów, z których używa dwóch.
7. **CSS** szablonu (z efektami z `themeOptions.css`) jest wbudowany w znacznik `<style>`. Nie ma osobnego pliku do pobrania.
8. Powstaje kompletny dokument HTML.

**Bezpieczeństwo:** treść w `<body>` escapuje React: każdy tekst użytkownika jest zamieniany na bezpieczne encje (`<script>` staje się `&lt;script&gt;`). Nagłówek `<head>` jest sklejany ręcznie, więc wartości z treści przechodzą przez `escapeHtml`. Bez tego tytuł `"><script>...` mógłby zamknąć atrybut i wstrzyknąć kod.

### Cały proces publikacji

```text
Użytkownik                Frontend (edytor)                 Backend                       Baza
    │ klik „Opublikuj”         │                                │                            │
    │─────────────────────────►│ ensurePageId()                 │                            │
    │                          │ otwiera PublishModal           │                            │
    │ wpisuje adres            │── GET /slugs/check (400 ms) ──►│ slugError, szukanie slug ─►│
    │                          │◄──────── available: true ──────│                            │
    │ klik „Opublikuj”         │── POST /pages/12/publish ─────►│ BEGIN SERIALIZABLE         │
    │                          │                                │ strona + właściciel ──────►│
    │                          │                                │ limit planu (1. publikacja)│
    │                          │                                │ renderPage() → HTML        │
    │                          │                                │ UPDATE slug, status,       │
    │                          │                                │   published_html... ──────►│
    │                          │                                │ COMMIT                     │
    │                          │◄──── { page: { slug, ... } } ──│                            │
    │◄── „Twoja strona jest online” + link                      │                            │

Gość                       nginx                         Express (site.js)               Baza
    │ GET /bistro-pod-lipa     │                                │                            │
    │─────────────────────────►│ brak pliku → @app ────────────►│ SLUG_REGEX                 │
    │                          │                                │ SELECT published_html ────►│
    │◄──────── HTML + CSP + Cache-Control: max-age=60 ──────────│                            │
```

> **Dlaczego HTML generowany raz przy publikacji?** Rozważane były trzy podejścia: (1) opublikowana strona jako aplikacja React w przeglądarce, (2) generowanie HTML przy każdym wejściu gościa, (3) generowanie raz przy publikacji i zapis w bazie. Wybrane zostało (3), bo:
> - **szybkość**: jeden mały plik HTML ze stylami w środku, bez JavaScriptu,
> - **SEO i podglądy linków**: roboty wyszukiwarek i komunikatory dostają kompletny HTML ze znacznikami meta, a aplikacja React wymagałaby uruchomienia JavaScriptu,
> - **bezpieczeństwo**: strona bez skryptów może mieć bardzo restrykcyjny CSP,
> - **stabilność**: opublikowana strona jest „zdjęciem” i nie zmienia się, gdy zmienia się kod aplikacji. Awaria edytora nie dotyka odwiedzających,
> - **obciążenie serwera**: przy wejściu gościa jest tylko odczyt jednej kolumny z bazy (plus minuta cache), bez renderowania.
>
> Koszt: po zmianie kodu szablonu już opublikowane strony mają stary HTML, dopóki właściciel nie kliknie „Aktualizuj”. Kolumna `published_content` pozwoliłaby w przyszłości wygenerować HTML wszystkich stron na nowo jednym skryptem.

## 13.2 Płatności od początku do końca

### Konfiguracja (jednorazowo, w panelu Stripe)

1. Produkty i ceny miesięczne: Basic (9 zł) i Pro (29 zł).
2. Identyfikatory cen Basic i Pro wpisane do `plans.stripe_price_id` w bazie.
3. Panel klienta (Billing Portal) skonfigurowany w ustawieniach Stripe (anulowanie, wznawianie, karty, faktury).
4. Webhook na adres `https://pg-craft.com/api/billing/webhook` z listą zdarzeń z rozdz. [8.4](#84-routeswebhookjs-powiadomienia-od-stripe). Sekret webhooka trafia do `STRIPE_WEBHOOK_SECRET`.

Dane karty nigdy nie trafiają na nasz serwer. Użytkownik podaje je na stronie Stripe, a Stripe odpowiada za zgodność ze standardem bezpieczeństwa kart płatniczych (PCI DSS).

### A. Pierwszy zakup

```text
PlanTab ─ POST /billing/checkout {plan:'basic'} ─► backend: brak subskrypcji, getOrCreateCustomer,
                                                    checkout.sessions.create ─► { url }
przeglądarka ─► strona płatności Stripe ─► użytkownik płaci
Stripe ─ webhook (checkout.session.completed, customer.subscription.created, invoice.paid) ─► syncCustomer:
         upsert subscriptions (status active), enforcePlanLimits (nic do zmiany)
Stripe ─ przekierowanie ─► /account?tab=plan&checkout=success
PlanTab ─ POST /billing/sync (na wypadek spóźnionego webhooka) ─► komunikat „Płatność przyjęta…”, odświeżenie konta
```

Od tej chwili `getCurrentPlan` zwraca plan Basic z limitem 1 i użytkownik może opublikować stronę.

### B. Podwyższenie w trakcie okresu (Basic → Pro)

1. Kliknięcie „Przejdź wyżej” na karcie Pro wysyła `PUT /billing/subscription { plan: 'pro' }`.
2. Limit nowego planu (3) jest większy od obecnego (1), więc zmiana jest natychmiastowa: w jedynej pozycji subskrypcji zostaje podmieniona cena.
3. `proration_behavior: 'always_invoice'`: Stripe wystawia fakturę na dopłatę za resztę okresu i pobiera ją z zapisanej karty.
4. Jeśli bank wymaga 3-D Secure, odpowiedź to 402 z linkiem „Potwierdź płatność”, a zmiana wejdzie po opłaceniu faktury (webhook, potem synchronizacja).
5. W przeciwnym razie synchronizacja od razu zapisuje plan Pro i limit 3.

### C. Obniżenie (Pro → Basic)

1. Jeśli użytkownik ma więcej opublikowanych stron niż 1, przeglądarka pyta o potwierdzenie (`confirmLimit`).
2. `PUT /billing/subscription`: limit nowego planu jest mniejszy, więc `scheduleChange` tworzy harmonogram z dwiema fazami (bieżąca bez zmian, następna z ceną Basic).
3. Synchronizacja zapisuje `scheduled_plan_id`, `scheduled_at` itd. Panel pokazuje „Zmiana zaplanowana na {data}” z przyciskiem „Cofnij”.
4. **Do końca okresu nic się nie zmienia.**
5. W dniu odnowienia Stripe przechodzi do drugiej fazy i wysyła webhooki (`customer.subscription.updated`, `subscription_schedule.*`).
6. Synchronizacja zapisuje plan Basic i wywołuje `enforcePlanLimits`: strony ponad limit wracają do szkiców, szkice ponad 5 dostają datę usunięcia, a panel konta pokazuje ostrzeżenie.
7. Po miesięcznej fazie harmonogram „puszcza” subskrypcję, która dalej odnawia się jako Basic.

### D. Anulowanie

1. Na karcie Free przycisk „Anuluj w płatnościach” otwiera panel Stripe (`POST /billing/portal`).
2. Użytkownik anuluje subskrypcję. Domyślnie działa ona do końca opłaconego okresu.
3. Webhook i synchronizacja zapisują `cancel_at`. Panel pokazuje, że subskrypcja się kończy, a przyciski zmieniają się na „Wznów w płatnościach”.
4. Po końcu okresu Stripe usuwa subskrypcję (`customer.subscription.deleted`, status `canceled`). `getCurrentPlan` nie znajduje aktywnej subskrypcji, więc użytkownik jest na planie free z limitem 0. `enforcePlanLimits` wyłącza wszystkie opublikowane strony.

### E. Nieudane odnowienie

1. Płatność za kolejny miesiąc się nie udaje (`invoice.payment_failed`), a status zmienia się na `past_due`.
2. `past_due` nadal liczy się jako aktywna subskrypcja, więc strony działają. Panel pokazuje ostrzeżenie o zaległej płatności.
3. Stripe ponawia próby według ustawień konta. Jeśli wszystkie się nie udadzą, subskrypcja zostaje anulowana (lub oznaczona jako nieopłacona) i limity są egzekwowane jak w punkcie D.

### F. Zgubiony webhook

Jeśli webhook nie dotrze (awaria serwera, błąd sieci), Stripe ponawia go przez kilka dni. Dodatkowo zadanie okresowe co godzinę synchronizuje aktywne subskrypcje, których okres minął ponad godzinę temu (rozdz. [8.5](#85-backendsrcjobsjs-zadania-co-godzinę)). Kopia w bazie nie rozjedzie się więc ze Stripe na długo.

## 13.3 Limity planów i okres karencji

| Reguła | Gdzie jest pilnowana |
|---|---|
| Najwyżej 5 szkiców przy tworzeniu strony | `POST /api/pages` (403) |
| Najwyżej 5 szkiców przy wyłączaniu publikacji | `POST /api/pages/:id/unpublish` (403) |
| Limit publikacji przy pierwszej publikacji | `POST /api/pages/:id/publish`, w transakcji `Serializable` (403 `PLAN_LIMIT`) |
| Dopasowanie stron po zmianie planu | `enforcePlanLimits` wywoływane przez `syncCustomer` |
| Zdjęcie daty usunięcia, gdy szkic znów się mieści | `enforcePlanLimits` po `DELETE /api/pages/:id` |
| Usunięcie szkicu po 14 dniach | zadanie okresowe `deleteExpiredPages` |
| Ostrzeżenie w panelu | zakładka Moje strony (pole `pending_deletion_at`) |

Przykładowa oś czasu:

| Dzień | Zdarzenie | Skutek |
|---|---|---|
| 1 | Użytkownik na Pro: 3 strony opublikowane, 4 szkice. Obniża plan na Basic | Zmiana zaplanowana. Wszystko działa jak dotąd |
| 15 | Odnowienie subskrypcji, wchodzi Basic | Zostaje strona opublikowana najwcześniej, 2 pozostałe wracają do szkiców. Szkiców jest teraz 6, więc najdawniej edytowany dostaje datę usunięcia: dzień 29. Ostrzeżenie w panelu |
| 20 | Użytkownik usuwa inny szkic | `enforcePlanLimits` po usunięciu: szkiców jest 5, więc oznaczony szkic traci datę i jest bezpieczny |
| 29 | (gdyby nic nie zrobił) | Zadanie okresowe usuwa oznaczony szkic i jego zdjęcia |

> **Dlaczego okres karencji?** Użytkownik po obniżeniu planu lub zakończeniu subskrypcji nie traci pracy od razu. Ma 14 dni, żeby wrócić na wyższy plan, usunąć zbędne szkice albo skopiować treść. Limit szkiców chroni system przed nadużyciami (miejsce w bazie i w R2), a jednocześnie pozwala użytkownikom planu darmowego wypróbować edytor.

## 13.4 Zdjęcia i pliki w R2

Są dwa rodzaje zdjęć:

| | Zdjęcia użytkowników | Zdjęcia domyślne szablonów |
|---|---|---|
| Gdzie | Bucket z `R2_BUCKET` | Katalog `templates/` w R2, pod własną domeną `cdn.pg-craft.com` |
| Klucz | `users/{userId}/pages/{pageId}/{losowe}.webp` | np. `bistro/hero.webp` |
| Adres publiczny | `R2_PUBLIC_URL/klucz` | `https://cdn.pg-craft.com/templates/...` |
| Kto zapisuje | przeglądarka użytkownika przez podpisany adres | wgrane ręcznie |
| Kto usuwa | backend (usunięcie strony, konta, przeterminowanego szkicu) | nikt (stałe) |

### Wgrywanie zdjęcia krok po kroku

```text
ImageField                     Backend                               R2
  │ zmniejszenie: 1600 px, WebP   │                                   │
  │ ensurePageId() ──────────────►│ POST /pages, jeśli strony nie ma  │
  │ POST /uploads/presign ───────►│ typ OK? strona użytkownika?       │
  │                               │ klucz users/5/pages/12/a1b2….webp │
  │◄── { uploadUrl, publicUrl } ──│ getSignedUrl: 5 min, Content-Type │
  │ PUT uploadUrl (plik) ────────────────────────────────────────────►│ sprawdza podpis i czas
  │◄───────────────────────────────────────────────────────── 200 ────│
  │ onChange(url) → autozapis     │                                   │
```

- Przeglądarka wysyła plik do innej domeny (R2), więc bucket ma ustawioną **politykę CORS** w panelu Cloudflare. Pozwala ona na metodę `PUT` z nagłówkiem `Content-Type` ze strony aplikacji. Bez niej przeglądarka zablokowałaby wysyłkę.
- Adres publiczny wstawiony do treści jest zwykłym adresem HTTPS, więc działa w podglądzie, na opublikowanej stronie (CSP pozwala na obrazki `https:`) i w znaczniku `og:image`.

### Usuwanie plików

| Kiedy | Co jest usuwane | Gdzie w kodzie |
|---|---|---|
| Usunięcie strony | `users/{u}/pages/{p}/` | `DELETE /api/pages/:id` |
| Usunięcie konta | `users/{u}/` | `DELETE /api/account` |
| Usunięcie przeterminowanego szkicu | `users/{u}/pages/{p}/` | `jobs.js` → `deleteExpiredPages` |

Ograniczenia (opisane też w rozdz. [17](#17-ograniczenia-i-kierunki-rozwoju)): zdjęcie podmienione albo usunięte w edytorze zostaje w R2 do czasu usunięcia całej strony, a podpisany adres nie ogranicza rozmiaru pliku. Limit 15 MB jest sprawdzany tylko w przeglądarce, a liczbę uploadów ogranicza `uploadLimiter`.

## 13.5 Pozostałe scenariusze

### Rejestracja

1. Gość klika „Załóż konto” w nawigacji albo „Zacznij za darmo” na stronie głównej i trafia na `/register`.
2. Formularz `AuthPage` wysyła `POST /api/auth/register`.
3. Backend waliduje dane, haszuje hasło, tworzy użytkownika i sesję. Odpowiedź ustawia ciasteczko `connect.sid`.
4. `AuthPage` wywołuje `login(user)`, więc nawigacja pokazuje „Moje strony”, a `<Navigate>` przenosi pod adres z `next` albo do galerii (`/templates`).

### Powrót następnego dnia

1. Przeglądarka ma ciasteczko (przy „zapamiętaj mnie” ważne 30 dni).
2. Przy starcie aplikacji `AuthProvider` wysyła `GET /api/auth/me`.
3. `express-session` znajduje sesję w tabeli `session`, a trasa zwraca użytkownika. Aplikacja wie, kto jest zalogowany, bez ponownego logowania.

### Wejście na `/account` bez logowania

1. `ProtectedRoute` czeka na `/auth/me`, a po odpowiedzi 401 przekierowuje na `/login?next=%2Faccount`.
2. `AuthPage` pokazuje formularz logowania.
3. Po zalogowaniu sprawdza `next` funkcją `safePath` i przechodzi na `/account`.

### Od szablonu do szkicu

1. W galerii użytkownik klika „Użyj szablonu”, a aplikacja przechodzi na `/editor/new/bistro`. Gość najpierw trafia na `/register?next=/editor/new/bistro`, a po rejestracji prosto do edytora.
2. Edytor pokazuje treść domyślną ze statusem „Zmień cokolwiek, żeby zapisać szkic”. W bazie nic jeszcze nie ma.
3. Pierwsza zmiana i sekunda przerwy wywołują `ensurePageId` → `POST /api/pages` z tytułem i treścią. Adres zmienia się na `/editor/12`.
4. Kolejne zmiany to `PATCH /api/pages/12` po sekundzie przerwy.
5. Jeśli użytkownik ma już 5 szkiców, `POST` zwraca 403 i edytor pokazuje komunikat z linkiem do listy stron.

### Zmiana hasła

1. Zakładka Ustawienia wysyła `PATCH /api/account/password`.
2. Backend sprawdza obecne hasło, zapisuje nowy skrót, usuwa wszystkie inne sesje użytkownika i tworzy bieżącą na nowo.
3. Na innych urządzeniach następne żądanie dostaje 401, więc użytkownik musi zalogować się nowym hasłem.

### Usunięcie konta

1. Ustawienia: hasło, zaznaczenie pola potwierdzenia, przycisk usunięcia konta.
2. `DELETE /api/account`: anulowanie subskrypcji w Stripe, usunięcie danych w transakcji, usunięcie plików z R2, usunięcie wszystkich sesji.
3. Frontend wywołuje `logout()` i przechodzi na stronę główną.

### Zmiana języka

1. Kliknięcie „EN” w nawigacji wywołuje `setLang('en')`.
2. `setLang` zapisuje język w `localStorage`, ustawia `<html lang="en">` i powiadamia słuchaczy.
3. Każdy komponent używający `useLang` rysuje się ponownie z angielskimi tekstami. Komunikaty z backendu, etykiety pól w edytorze i nazwy szablonów zostają po polsku (rozdz. [9.9](#99-dwujęzyczność-srclang)).
4. Treść stron użytkowników się nie zmienia, bo to dane, a nie interfejs.

# 14. Wdrożenie (produkcja)

## 14.1 Infrastruktura

| Element | Co | Uwagi |
|---|---|---|
| Serwer | VPS w OVHcloud (lokalizacja: Wielka Brytania), Ubuntu | Użytkownik `ubuntu`, logowanie po SSH kluczem (`~/.ssh/pgcraft_vps` na Twoim komputerze) |
| Domena | `pg-craft.com`, kupiona w Cloudflare | Rekordy DNS typu A dla `pg-craft.com` i `www` wskazują adres IP serwera |
| Zapora | UFW na serwerze | Przepuszcza tylko SSH, HTTP (80) i HTTPS (443). Sprawdzisz to poleceniem `sudo ufw status` |
| Kontenery | Docker + Docker Compose | `db`, `app`, `web` (rozdz. [14.3](#143-docker-composeyml-trzy-kontenery)) |
| Certyfikat | Let's Encrypt (certbot) | Odnawiany automatycznie (rozdz. [14.5](#145-certyfikat-https-lets-encrypt)) |
| Zdjęcia | Cloudflare R2 | Bucket ze zdjęciami użytkowników, zdjęcia domyślne pod `cdn.pg-craft.com`, prywatny bucket na kopie bazy |
| Płatności | Stripe | Webhook na `https://pg-craft.com/api/billing/webhook` |

## 14.2 `Dockerfile`: trzy etapy budowania

Dockerfile ma trzy etapy (multi-stage build). Każdy zaczyna się od `FROM` i może kopiować pliki z wcześniejszych etapów. Do gotowych obrazów trafia tylko to, co potrzebne do działania.

```dockerfile
FROM node:22-slim AS frontend
WORKDIR /app/frontend/frontend
COPY frontend/frontend/package.json frontend/frontend/package-lock.json ./
RUN npm ci
COPY frontend/frontend/ ./
RUN npm run build && npm run build:ssr
```

**Etap `frontend`** buduje aplikację React:

- Najpierw kopiowane są tylko pliki `package.json` i `package-lock.json`, a potem `npm ci` instaluje zależności. Docker zapamiętuje wynik każdego kroku (cache warstw). Dopóki zależności się nie zmienią, instalacja nie jest powtarzana przy kolejnych budowaniach, nawet gdy zmienia się kod.
- `npm ci` instaluje dokładnie wersje z pliku lock, więc budowanie jest powtarzalne.
- `npm run build` tworzy `dist/` (pliki aplikacji), a `npm run build:ssr` tworzy paczkę SSR. Paczka trafia do `/app/backend/ssr`, bo `vite.config.js` ma `outDir: '../../backend/ssr'`.

```dockerfile
FROM node:22-slim AS app
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci
COPY backend/ ./
RUN npx prisma generate --config prisma7.config.ts
COPY --from=frontend /app/backend/ssr ./ssr
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node", "index.js"]
```

**Etap `app`** to obraz backendu:

- Instaluje OpenSSL, którego wymagają narzędzia Prismy. Na końcu usuwa listy pakietów, żeby obraz był mniejszy.
- Instaluje zależności, kopiuje kod i generuje klienta Prisma.
- `COPY --from=frontend` kopiuje paczkę SSR z poprzedniego etapu. Obraz backendu nie zawiera kodu źródłowego frontendu.
- `NODE_ENV=production` włącza tryb produkcyjny (bezpieczne ciasteczka, zaufanie do proxy).
- `USER node`: proces działa jako zwykły użytkownik, a nie administrator. Gdyby ktoś przejął aplikację, ma ograniczone uprawnienia w kontenerze.
- `CMD` uruchamia serwer.

```dockerfile
FROM nginx:stable-alpine AS web
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=frontend /app/frontend/frontend/dist /usr/share/nginx/html
```

**Etap `web`** to obraz nginx z konfiguracją i plikami aplikacji z etapu `frontend`. Jest bardzo mały, bo zawiera tylko nginx (wersja Alpine) i pliki statyczne.

## 14.3 `docker-compose.yml`: trzy kontenery

```yaml
services:
  db:
    image: postgres:18-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: pagecraft
      POSTGRES_USER: pagecraft
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U pagecraft -d pagecraft"]
      interval: 5s
      timeout: 3s
      retries: 10

  app:
    build:
      context: .
      target: app
    restart: unless-stopped
    env_file: .env
    environment:
      DATABASE_URL: postgresql://pagecraft:${POSTGRES_PASSWORD}@db:5432/pagecraft
    depends_on:
      db:
        condition: service_healthy

  web:
    build:
      context: .
      target: web
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./certs:/etc/nginx/certs:ro
      - ./certbot/www:/var/www/certbot:ro
    depends_on:
      - app

volumes:
  pgdata:
```

| Element | Znaczenie |
|---|---|
| `restart: unless-stopped` | Kontener uruchamia się ponownie po awarii i po restarcie serwera, chyba że zatrzymano go ręcznie |
| `${POSTGRES_PASSWORD}` | Wartość z pliku `.env` obok `docker-compose.yml` |
| `volumes: pgdata:/var/lib/postgresql` | Dane bazy są w nazwanym wolumenie Dockera. Przetrwają usunięcie i ponowne utworzenie kontenera. Obraz PostgreSQL 18 trzyma dane w podkatalogu z numerem wersji, dlatego wolumen jest zamontowany poziom wyżej |
| `healthcheck` | Co 5 s sprawdza, czy baza przyjmuje połączenia (`pg_isready`) |
| `build: target: app` | Obraz budowany z etapu `app` Dockerfile |
| `env_file: .env` | Wszystkie zmienne z `.env` trafiają do kontenera jako zmienne środowiskowe |
| `DATABASE_URL: ...@db:5432/...` | Nadpisuje adres bazy. `db` to nazwa usługi. Docker Compose tworzy wewnętrzną sieć, w której nazwy usług działają jak nazwy hostów |
| `depends_on: condition: service_healthy` | Aplikacja startuje dopiero, gdy baza jest gotowa. Bez tego mogłaby wystartować wcześniej i nie połączyć się z bazą |
| `ports: 80, 443` | Tylko `web` jest dostępny z internetu |
| `./certs:...:ro` | Certyfikaty z serwera, tylko do odczytu |
| `./certbot/www:...:ro` | Katalog, z którego nginx serwuje pliki weryfikacji Let's Encrypt |

Kontenery `db` i `app` **nie mają opublikowanych portów**, więc baza i Express są niedostępne z internetu. Ruch przechodzi wyłącznie przez nginx.

## 14.4 `nginx/default.conf`

### Port 80: przekierowanie na HTTPS

```nginx
server {
    listen 80;
    server_name _;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}
```

Każde żądanie HTTP dostaje stałe przekierowanie (301) na ten sam adres przez HTTPS. Wyjątkiem są pliki weryfikacyjne Let's Encrypt, które muszą być dostępne przez zwykłe HTTP (rozdz. [14.5](#145-certyfikat-https-lets-encrypt)). `server_name _` oznacza dowolną nazwę hosta.

### Port 443: właściwa strona

```nginx
server {
    listen 443 default_server;
    http2 on;
    server_name _;

    ssl_certificate /etc/nginx/certs/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/privkey.pem;

    root /usr/share/nginx/html;

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;

    location /api/ {
        proxy_pass http://app:3000;
    }

    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    location = / {
        add_header Cache-Control "no-cache";
        try_files /index.html =404;
    }

    location ~ ^/(templates|account|editor|login|register)(/|$) {
        add_header Cache-Control "no-cache";
        try_files /index.html =404;
    }

    location / {
        try_files $uri @app;
    }

    location @app {
        proxy_pass http://app:3000;
    }
}
```

- **`default_server`**: ten blok obsługuje każdą nazwę hosta, której nie przypisano innemu blokowi, czyli `pg-craft.com`.
- **`http2 on`**: protokół HTTP/2 przesyła wiele plików jednym połączeniem.
- **Parametr `ssl`** jest wpisany tylko w bloku `www` (niżej). W nginx dotyczy on całego gniazda nasłuchującego na porcie 443, więc oba bloki i tak działają przez HTTPS. Dla czytelności warto go dopisać także tutaj (`listen 443 ssl default_server;`).
- **`gzip`**: kompresja plików tekstowych. HTML jest kompresowany zawsze, więc nie ma go na liście.
- **Nagłówki `proxy_set_header`** przekazują do Express prawdziwy adres klienta i informację o HTTPS. Korzysta z nich `trust proxy` (rozdz. [6.2](#62-backendsrcappjs-składanie-aplikacji)).

| `location` | Co obsługuje | Dlaczego tak |
|---|---|---|
| `/api/` | Przekazanie do Express (`app:3000`, nazwa usługi w sieci Dockera) | Backend |
| `/assets/` | Pliki JS i CSS z cache na rok (`immutable`) | Nazwy plików zawierają skrót zawartości, więc nowa wersja ma nową nazwę i cache nigdy nie pokaże starej |
| `= /`, `~ ^/(templates\|account\|editor\|login\|register)` | `index.html` z `no-cache` | Trasy SPA. `no-cache` każe przeglądarce za każdym razem sprawdzić, czy `index.html` się nie zmienił. Po wdrożeniu użytkownik od razu dostaje nową wersję, która wskazuje na nowe pliki w `/assets/` |
| `/` (pozostałe) | `try_files $uri @app`: plik statyczny, jeśli istnieje (miniatury, zrzuty, ikona), w przeciwnym razie Express | Opublikowane strony użytkowników i strona 404 |
| `@app` | Nazwana lokalizacja: przekazanie do Express | Używana przez `try_files` |

Nginx wybiera `location` według reguł: najpierw dopasowania dokładne (`=`), potem wyrażenia regularne (`~`), a na końcu najdłuższy pasujący przedrostek.

### Przekierowanie `www`

```nginx
server {
    listen 443 ssl;
    http2 on;
    server_name www.pg-craft.com;

    ssl_certificate /etc/nginx/certs/fullchain.pem;
    ssl_certificate_key /etc/nginx/certs/privkey.pem;

    return 301 https://pg-craft.com$request_uri;
}
```

`https://www.pg-craft.com/...` przekierowuje na `https://pg-craft.com/...`. Jeden certyfikat obejmuje obie nazwy.

## 14.5 Certyfikat HTTPS (Let's Encrypt)

1. **Certbot** działa na serwerze, poza kontenerami, w trybie `webroot`. Żeby wydać certyfikat, Let's Encrypt sprawdza, czy kontrolujemy domenę: certbot zapisuje plik z tokenem w `./certbot/www/.well-known/acme-challenge/`, a serwery Let's Encrypt pobierają go przez `http://pg-craft.com/.well-known/acme-challenge/...`. nginx serwuje ten plik z zamontowanego katalogu (blok portu 80).
2. Certyfikat jest ważny 90 dni. Certbot odnawia go automatycznie (timer systemowy) na około 30 dni przed wygaśnięciem.
3. Po odnowieniu uruchamia się **deploy hook** `/usr/local/bin/pgcraft-certs.sh`. Skrypt kopiuje nowe pliki `fullchain.pem` i `privkey.pem` do `./certs` (zamontowanego w nginx) i przeładowuje nginx w kontenerze, żeby zaczął używać nowego certyfikatu.

Katalogi `certs/` i `certbot/` są w `.gitignore`. Klucz prywatny certyfikatu nigdy nie trafia do repozytorium.

## 14.6 Kopie zapasowe bazy

- Skrypt `~/bin/backup-db.sh` na serwerze robi zrzut bazy z kontenera `db` narzędziem `pg_dump` i wysyła go narzędziem **rclone** do prywatnego bucketu R2 `pagecraft-backups`.
- Uruchamia go **cron** codziennie o 3:15.
- Kopia leży poza serwerem, więc awaria serwera albo usunięcie wolumenu nie oznacza utraty danych.
- Przywrócenie: pobierz wybrany plik przez rclone i wczytaj go do bazy w kontenerze (`psql` albo `pg_restore`, zależnie od formatu zrzutu w skrypcie). Warto raz przećwiczyć przywracanie na lokalnej bazie, bo nieprzetestowana kopia nie daje pewności.

Zdjęcia w R2 nie są objęte tą kopią. R2 przechowuje dane w wielu kopiach po stronie Cloudflare.

## 14.7 Wdrożenie nowej wersji

Na serwerze, w katalogu repozytorium:

```bash
git pull
docker compose up -d --build
```

1. `git pull` pobiera nowy kod z GitHuba.
2. `docker compose up -d --build` buduje obrazy na nowo (frontend z paczką SSR, backend, nginx) i odtwarza kontenery, które się zmieniły. Kontener bazy zostaje, a dane są w wolumenie. Przerwa w działaniu trwa kilka sekund. `-d` uruchamia kontenery w tle.

> **Uwaga: która wersja działa na serwerze.** Serwer pg-craft.com pobiera gałąź `main`, czyli wersję biznesową. Wersja `praca` istnieje tylko lokalnie i nie jest wdrażana. Gdyby kiedyś miała trafić na serwer (np. do pokazania na obronie pod osobnym adresem), trzeba na nim przełączyć gałąź i przed wdrożeniem wykonać `db push`, bo schemat bazy różni się dwiema kolumnami (rozdz. [5.3](#53-tabele-kolumna-po-kolumnie)). Nie scalaj `praca` do `main`, bo serwer przy następnym `git pull` wdrożyłby wersję bez dokupowania stron i e-maili.

Przydatne polecenia:

| Polecenie | Do czego |
|---|---|
| `docker compose ps` | Stan kontenerów |
| `docker compose logs -f app` | Logi backendu na żywo (błędy, zadania okresowe) |
| `docker compose exec app npx prisma db push --config prisma7.config.ts` | Wprowadzenie zmian schematu bazy (CLI Prismy jest w obrazie, bo `npm ci` instaluje też zależności deweloperskie) |
| `docker compose exec -T db psql -U pagecraft -d pagecraft < backend/prisma/seed.sql` | Wczytanie danych startowych, np. po dodaniu szablonu |
| `docker compose exec db psql -U pagecraft -d pagecraft` | Konsola SQL bazy, np. do wpisania `stripe_price_id` |

# 15. Bezpieczeństwo

Zestawienie zagrożeń i zabezpieczeń zastosowanych w PageCraft. Szczegóły są w rozdziałach, do których odsyła ostatnia kolumna.

| Zagrożenie | Zabezpieczenie | Gdzie |
|---|---|---|
| Wyciek bazy i odczytanie haseł | Hasła tylko jako skróty bcrypt (12 rund, losowa sól w skrócie). Limit 72 bajtów | `utils/users.js`, rozdz. [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje) |
| Zgadywanie haseł | Limit nieudanych logowań: 20 na adres IP w 15 minut | `middleware/limiters.js`, rozdz. [6.7](#67-backendsrcmiddlewarelimitersjs-limity-żądań) |
| Masowe zakładanie kont przez boty | Najwyżej 5 rejestracji z adresu IP na godzinę | `middleware/limiters.js`, rozdz. [6.7](#67-backendsrcmiddlewarelimitersjs-limity-żądań) |
| Sprawdzanie, czy e-mail ma konto, po czasie odpowiedzi | Porównanie z `DUMMY_HASH`, gdy użytkownika nie ma, i jeden komunikat dla obu błędów | `routes/auth.js`, rozdz. [7.2](#72-routesauthjs-apiauth) |
| Kradzież ciasteczka sesji skryptem (XSS) | Ciasteczko `httpOnly`. Escapowanie tekstów przez React | `middleware/session.js` |
| Podrobienie ciasteczka | Podpis HMAC kluczem `SESSION_SECRET` | `middleware/session.js` |
| Session fixation | Nowy identyfikator sesji po zalogowaniu i zmianie hasła (`regenerate`) | `startSession`, rozdz. [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje) |
| CSRF (żądanie wysłane z obcej strony) | `SameSite=Lax`, API przyjmuje tylko JSON, aplikacja i API pod jednym adresem | rozdz. [6.4](#64-backendsrcmiddlewaresessionjs-sesje) |
| Dostęp po wycieku hasła | Zmiana hasła wylogowuje inne urządzenia. Operacje wrażliwe wymagają hasła | `routes/account.js`, rozdz. [7.3](#73-routesaccountjs-apiaccount) |
| Dostęp do cudzych stron (IDOR) | Każde zapytanie o stronę ma warunek `user_id = zalogowany`. Cudza strona daje 404 | `routes/pages.js`, rozdz. [7.1](#71-wspólny-wzorzec-trasy) |
| Złe lub złośliwe dane wejściowe | Sprawdzanie typów i długości, limit body 200 KB i treści 100 KB, `parseId` | trasy, rozdz. [7](#7-backend-trasy-api) |
| SQL injection | Prisma i parametry w zapytaniach. Ręczne SQL tylko z parametrami (`$1`, tagged template) | rozdz. [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje), [6.12](#612-backendsrcutilslimitsjs-egzekwowanie-limitów) |
| XSS na opublikowanej stronie | React escapuje treść, `escapeHtml` w `<head>`, CSP bez skryptów (`default-src 'none'`). React 19 blokuje też linki `javascript:` w `href` | `renderPage.jsx`, `routes/site.js`, rozdz. [7.9](#79-routessitejs-serwowanie-opublikowanych-stron), [13.1](#131-publikacja-strony-i-ssr) |
| Open redirect po zalogowaniu | Parametr `next` musi być ścieżką wewnętrzną (`safePath`) | rozdz. [9.5](#95-logowanie-po-stronie-frontendu) |
| Fałszywe powiadomienia „płatność udana” | Weryfikacja podpisu webhooka Stripe | `routes/webhook.js`, rozdz. [8.4](#84-routeswebhookjs-powiadomienia-od-stripe) |
| Podwójni klienci lub płatności przy ponowieniu żądania | Klucz idempotencji przy tworzeniu klienta Stripe | `billing.js`, rozdz. [8.2](#82-backendsrcstripejs-i-backendsrcbillingjs) |
| Wyciek danych kart | Dane kart obsługuje wyłącznie Stripe (Checkout, panel klienta) | rozdz. [13.2](#132-płatności-od-początku-do-końca) |
| Nadużycie uploadu | Podpisany adres: 5 minut, jeden plik, typ w podpisie, losowa nazwa, katalog strony. Dozwolone tylko JPG, PNG, WebP. Limit 100 na godzinę | `storage.js`, `routes/uploads.js`, rozdz. [7.7](#77-routesuploadsjs-post-apiuploadspresign)–[7.8](#78-backendsrcstoragejs-pliki-w-cloudflare-r2) |
| Wyciek prywatnych danych ze zdjęć | Zmniejszanie w przeglądarce usuwa metadane EXIF (w tym GPS) | `ImageField.jsx`, rozdz. [11.9](#119-imagefieldjsx-wgrywanie-zdjęć) |
| Wyciek sekretów | `.env` poza gitem. Do frontendu trafiają tylko zmienne `VITE_` bez sekretów | rozdz. [4](#4-uruchomienie-i-konfiguracja) |
| Podsłuch | HTTPS wszędzie, przekierowanie z HTTP, ciasteczko `secure` | rozdz. [14.4](#144-nginxdefaultconf) |
| Dostęp do bazy z internetu | Baza i Express bez publicznych portów. Zapora UFW. SSH tylko z kluczem | rozdz. [14.1](#141-infrastruktura), [14.3](#143-docker-composeyml-trzy-kontenery) |
| Przejęcie aplikacji w kontenerze | Proces działa jako użytkownik `node`, a nie root | rozdz. [14.2](#142-dockerfile-trzy-etapy-budowania) |
| Wyścig przy limitach (dwie operacje naraz) | Transakcje `Serializable` i unikalne indeksy | rozdz. [6.12](#612-backendsrcutilslimitsjs-egzekwowanie-limitów), [7.4](#74-routespagesjs-apipages) |
| Zdradzanie szczegółów błędów | Ogólny komunikat 500, szczegóły tylko w logach serwera | rozdz. [6.6](#66-backendsrcmiddlewareerrorsjs) |

> **Na obronie.** „Co się stanie, gdy użytkownik wpisze `<script>alert(1)</script>` jako nazwę restauracji?” React zamieni nawiasy na encje i na stronie pojawi się dosłowny tekst. Gdyby jakimś sposobem kod trafił do HTML, CSP opublikowanej strony i tak zablokuje wykonanie każdego skryptu.

# 16. Decyzje projektowe: dlaczego tak, a nie inaczej

**Dlaczego React z Vite, a nie Next.js?** Aplikacja to w większości interaktywny panel za logowaniem (edytor, konto), czyli typowe SPA. Jedyne miejsce, gdzie potrzebny jest HTML generowany na serwerze, to opublikowane strony. Te generuje jedna własna funkcja SSR wywoływana raz przy publikacji. Next.js wymagałby osobnego serwera Node dla frontendu i narzucałby swoją architekturę, a Vite daje proste SPA i jeden dodatkowy punkt wejścia dla SSR. Osobny backend w Express wyraźnie oddziela frontend od API.

**Dlaczego Express, a nie NestJS albo Spring Boot?** API ma około 25 endpointów, więc lekki framework wystarcza. Ten sam język po obu stronach pozwala backendowi uruchamiać kod szablonów React (paczka SSR). W Javie (Spring Boot) byłoby to bardzo trudne.

**Dlaczego JavaScript, a nie TypeScript?** Mniejszy próg wejścia i szybsze tworzenie przy projekcie tej wielkości. Podpowiedzi typów i tak daje wygenerowany klient Prisma. Ryzyko błędów typów po stronie serwera ogranicza walidacja wszystkich danych wejściowych. Przejście na TypeScript jest możliwe stopniowo.

**Dlaczego PostgreSQL?** Dane są relacyjne (użytkownicy, strony, plany, subskrypcje) i wymagają transakcji. PostgreSQL ma przy tym typ JSON do treści stron, indeksy częściowe i jest darmowy. Ta sama baza przechowuje sesje.

**Dlaczego Prisma?** Schemat bazy w jednym czytelnym pliku, zapytania z podpowiedziami i automatyczne parametryzowanie (ochrona przed SQL injection). Ceną jest dodatkowa warstwa abstrakcji i kilka nieoczywistych zachowań, np. automatyczne `updated_at` czy `Prisma.DbNull` dla JSON.

**Dlaczego sesje w bazie, a nie tokeny JWT?** Sesję można natychmiast unieważnić: wylogowanie, wylogowanie innych urządzeń po zmianie hasła, usunięcie konta. Ważnego tokenu JWT nie da się odwołać bez dodatkowej listy zablokowanych tokenów. Ciasteczko `httpOnly` jest też bezpieczniejsze niż token trzymany w `localStorage`, który może odczytać wstrzyknięty skrypt. Koszt to jedno zapytanie do bazy przy każdym żądaniu, pomijalne przy tej skali.

**Dlaczego treść strony jako JSON?** Każdy szablon ma inne sekcje. Osobne tabele wymagałyby zmiany bazy przy każdym nowym szablonie. JSON przechowuje dowolną strukturę, a jej kształt wyznacza definicja szablonu (rozdz. [5.7](#57-jak-wygląda-treść-strony-pagescontent)).

**Dlaczego definicje szablonów są w kodzie, a nie w bazie?** Szablon to kod: komponent React i CSS. Musi być wersjonowany w gicie i budowany razem z aplikacją. Baza przechowuje tylko katalog: listę, kategorie, miniatury i flagę aktywności.

**Dlaczego formularz edytora jest generowany z definicji?** Nowy szablon nie wymaga zmian w edytorze. Edytor ma tyle kodu, ile typów pól, a nie tyle, ile szablonów (rozdz. [10.2](#102-anatomia-definitionjs)).

**Dlaczego podgląd w `<iframe>` z portalem?** Izolacja stylów w obie strony i prawdziwy układ mobilny w podglądzie telefonu, przy zachowaniu jednego drzewa React i natychmiastowych aktualizacji (rozdz. [11.10](#1110-previewframejsx-podgląd-w-ramce)).

**Dlaczego `useReducer`, a nie Redux?** Stan treści dotyczy tylko edytora, a reducer z dwiema akcjami w zupełności wystarcza. Globalny jest tylko stan logowania, a do niego wystarcza Context.

**Dlaczego autozapis z opóźnieniem i leniwe szkice?** Użytkownik nie musi pamiętać o zapisywaniu, a serwer dostaje jedno żądanie na serię zmian zamiast żądania na każdą literę. Strona powstaje w bazie dopiero przy pierwszej zmianie, więc oglądanie szablonów nie zostawia pustych szkiców (rozdz. [11.5](#115-useautosavejs-automatyczny-zapis)).

**Dlaczego HTML generowany raz przy publikacji?** Szybkość, SEO, bezpieczeństwo (strona bez skryptów), niezależność od zmian w aplikacji i małe obciążenie serwera (rozdz. [13.1](#131-publikacja-strony-i-ssr)).

**Dlaczego adresy `pg-craft.com/nazwa`, a nie subdomeny `nazwa.pg-craft.com`?** Nie trzeba certyfikatu na wszystkie subdomeny (wildcard) ani dodatkowej konfiguracji DNS, a adres jest krótki. Kosztem jest lista adresów zarezerwowanych. Subdomeny lub własne domeny klientów można dodać później.

**Dlaczego Cloudflare R2 i podpisane adresy?** Pliki na dysku serwera komplikowałyby kopie zapasowe i obciążały łącze serwera. R2 jest tani, nie pobiera opłat za transfer i jest zgodny z API S3, więc łatwo zmienić dostawcę. Podpisane adresy sprawiają, że pliki nie przechodzą przez nasz serwer, a klucze dostępu z niego nie wychodzą.

**Dlaczego Stripe i jedna funkcja synchronizacji?** Stripe obsługuje subskrypcje, proporcjonalne rozliczenia, 3-D Secure, faktury i panel klienta. Synchronizacja pełnego stanu zamiast obsługi każdego zdarzenia jest odporna na kolejność, duplikaty i zgubione zdarzenia (rozdz. [8.4](#84-routeswebhookjs-powiadomienia-od-stripe)).

**Dlaczego obniżenie planu dopiero od następnego okresu?** Użytkownik zapłacił za bieżący miesiąc, więc do jego końca powinien zachować to, za co zapłacił (rozdz. [8.3](#83-routesbillingjs-apibilling)).

**Dlaczego transakcje `Serializable`?** Sprawdzenie limitu i publikacja (albo egzekwowanie limitów) muszą być niepodzielne. Inaczej dwie równoległe operacje mogłyby razem przekroczyć limit.

**Dlaczego Docker, nginx i własny VPS, a nie platforma typu Vercel czy Heroku?** Pełna kontrola nad serwerem i kosztami oraz wszystkie elementy (baza, backend, pliki statyczne) w jednym miejscu. Docker daje powtarzalne środowisko i wdrożenie jednym poleceniem. nginx wydajnie serwuje pliki, obsługuje HTTPS, HTTP/2 i cache. Ceną jest odpowiedzialność za utrzymanie: aktualizacje systemu, kopie zapasowe, certyfikaty.

**Dlaczego własny moduł tłumaczeń zamiast biblioteki?** Interfejs ma około 200 krótkich tekstów i dwa języki. Funkcja `t()` z podstawianiem wartości i hook oparty na `useSyncExternalStore` mieszczą się w 36 liniach, które łatwo wyjaśnić. Biblioteka (np. i18next) dałaby formy liczby mnogiej i ładowanie tłumaczeń z sieci, ale przy tej skali to zbędna zależność (rozdz. [9.9](#99-dwujęzyczność-srclang)).

**Dlaczego część publiczna jest ciemna, a edytor jasny?** Część publiczna ma przyciągać uwagę i wyróżniać produkt, więc korzysta z ciemnego tła i gradientów. W edytorze użytkownik spędza najwięcej czasu i ocenia kolory własnej strony, więc jasne, neutralne tło mniej przeszkadza w ocenie podglądu. Oba zestawy kolorów są od siebie niezależne (rozdz. [9.10](#910-jak-zorganizowane-są-style)).

# 17. Ograniczenia i kierunki rozwoju

Uczciwa lista słabych miejsc. Warto ją znać, bo pytania o ograniczenia są częste, a świadomość ograniczeń dobrze świadczy o autorze.

## Funkcjonalne

- **Brak weryfikacji e-maila** przy rejestracji i przy zmianie adresu.
- **Brak resetu hasła** („Nie pamiętam hasła”). Przed uruchomieniem biznesowym to konieczne.
- **Brak własnych domen klientów** i subdomen.
- **Brak powiadomień e-mail.** O wyłączeniu stron po zmianie planu i o szkicach do usunięcia użytkownik dowie się dopiero z panelu konta.
- **Tłumaczenie tylko interfejsu.** Komunikaty backendu, etykiety pól w edytorze i nazwy szablonów są zawsze po polsku. Strona 404 i stałe napisy w szablonach też.
- **Brak dokupowania pojedynczych stron.** Kto potrzebuje więcej niż 3 opublikowane strony, nie ma takiej możliwości.
- **Opublikowane strony nie aktualizują się po zmianie kodu szablonu.** Trzeba kliknąć „Aktualizuj”.
- **Ponowna publikacja ustawia `published_at` na teraz**, więc przy obniżeniu planu taka strona jest traktowana jako opublikowana najpóźniej.
- Po usunięciu szkicu w panelu plakietki „Usunięcie” innych szkiców odświeżają się dopiero po ponownym załadowaniu listy.
- Brak statystyk odwiedzin i formularzy kontaktowych na stronach (CSP blokuje wysyłanie formularzy).
- Pole `version` w definicjach szablonów nie jest używane i nie ma mechanizmu przekształcania starej treści.

## Techniczne

- **Brak testów automatycznych.** Jest tylko plik `test.http` do ręcznego testowania API. Warto dodać testy integracyjne API (np. supertest) i testy E2E najważniejszych procesów (np. Playwright).
- **Osierocone pliki w R2**: zdjęcie podmienione albo usunięte w edytorze zostaje w R2 do usunięcia całej strony.
- **Podpisany adres nie ogranicza rozmiaru pliku.** Limit 15 MB jest tylko w przeglądarce.
- **Autozapis nie czeka na zakończenie poprzedniego zapisu.** Przy bardzo wolnym łączu dwa żądania `PATCH` mogą dotrzeć w odwrotnej kolejności.
- **Liczniki limitów żądań są w pamięci procesu, a zadania okresowe działają przez `setInterval`.** Oba rozwiązania zakładają jedną instancję serwera.
- **Tylko trzy limity żądań.** Nie są ograniczone m.in. zmiana e-maila, hasła i usunięcie konta (wymagają hasła, więc zalogowany napastnik mógłby próbować je zgadywać bez limitu), tworzenie stron, publikacja i operacje płatności.
- **`prisma db push` zamiast migracji**: brak historii zmian schematu.
- **Nagłówki bezpieczeństwa aplikacji**: brak HSTS i ochrony przed osadzaniem w ramce (`frame-ancestors` / `X-Frame-Options`). Parametr `ssl` jest wpisany tylko w bloku `www` konfiguracji nginx (działa, ale jest mniej czytelne).
- **Brak monitoringu i zbierania błędów** (np. Sentry). Logi są dostępne tylko przez `docker compose logs`.
- **Przywracanie kopii zapasowej nie zostało przećwiczone.**
- **Pozostałości do sprzątnięcia**: nieaktualne żądanie w `test.http`, błąd ESLint w `AuthContext.jsx` (plik eksportuje komponent i hook).
- **Jedna paczka JavaScript** dla całej aplikacji, bez leniwego ładowania widoków (rozdz. [9.4](#94-srcappjsx-trasy-aplikacji)).

## Pomysły na rozwój

- Reset hasła, weryfikacja e-maila i powiadomienia o zmianach limitów (np. przez usługę Resend).
- Własne domeny klientów.
- Więcej szablonów, kolejność sekcji zmieniana przeciąganiem, ukrywanie sekcji.
- Ponowne generowanie HTML wszystkich opublikowanych stron po aktualizacji szablonu (na podstawie `published_content`).
- Zadanie sprzątające osierocone pliki w R2.
- Formularz kontaktowy obsługiwany przez backend, statystyki odwiedzin.
- Testy automatyczne i CI (np. GitHub Actions budujące obrazy Dockera przy każdym pushu).
- Kody błędów z backendu zamiast gotowych zdań, żeby komunikaty też były tłumaczone.
- Dodatkowe limity żądań dla operacji wymagających hasła.

# 18. Pytania kontrolne

Spróbuj odpowiedzieć na każde pytanie własnymi słowami, zanim przeczytasz podpowiedź. Jeśli odpowiedź sprawia trudność, wróć do wskazanego rozdziału.

## Architektura

#### 1. Z jakich części składa się system i jak się komunikują?

Przeglądarka, nginx, Express, PostgreSQL oraz Stripe i R2. nginx serwuje pliki aplikacji i przekazuje `/api` oraz adresy stron do Express, który korzysta z bazy przez Prismę (rozdz. [2.1](#21-elementy-systemu)).

#### 2. Jakie trzy rodzaje treści serwuje aplikacja?

SPA (aplikacja React), API JSON pod `/api` i opublikowane strony jako statyczny HTML pod `/{adres}` (rozdz. [1](#1-pagecraft-w-pigułce)).

#### 3. Jak backend generuje HTML szablonu, skoro szablony są we frontendzie?

Vite kompiluje funkcję `renderPage` z szablonami i Reactem do paczki `backend/ssr/renderPage.cjs`, którą backend wczytuje przez `require` (rozdz. [13.1](#131-publikacja-strony-i-ssr)).

#### 4. Czym różni się środowisko lokalne od produkcyjnego?

Lokalnie Vite (5173) przekazuje `/api` do Express (3000), paczkę SSR buduje się ręcznie, ciasteczko nie wymaga HTTPS. Na produkcji wszystko stoi za nginx w Dockerze, a `NODE_ENV=production` włącza bezpieczne ciasteczka i zaufanie do proxy (rozdz. [2.5](#25-środowisko-deweloperskie-a-produkcyjne)).

## Baza danych

#### 5. Dlaczego są osobne kolumny `content`, `published_content` i `published_html`?

`content` to szkic edytowany w edytorze. `published_html` to gotowa strona widoczna dla gości. `published_content` to kopia treści z chwili publikacji. Dzięki temu można edytować stronę bez zmiany wersji publicznej (rozdz. [5.3](#53-tabele-kolumna-po-kolumnie)).

#### 6. Co to jest indeks częściowy i gdzie jest użyty?

Indeks obejmujący tylko wiersze spełniające warunek. Unikalność `slug` dotyczy tylko stron z adresem, a indeks `pending_deletion_at` tylko oznaczonych szkiców (rozdz. [5.5](#55-indeksy)).

#### 7. Po co tabela `subscriptions`, skoro dane są w Stripe?

Szybkie sprawdzanie planu bez pytania Stripe i możliwość sprawdzania limitów w transakcji bazy. Kopię odświeża `syncCustomer` (rozdz. [5.3](#53-tabele-kolumna-po-kolumnie), [8.2](#82-backendsrcstripejs-i-backendsrcbillingjs)).

#### 8. Co robi `ON CONFLICT` w `seed.sql`?

Pozwala uruchamiać skrypt wielokrotnie. Plany nie są nadpisywane (`DO NOTHING`), szablony są aktualizowane (`DO UPDATE`) (rozdz. [5.6](#56-dane-startowe-backendprismaseedsql)).

## Backend i bezpieczeństwo

#### 9. W jakiej kolejności żądanie przechodzi przez middleware i dlaczego webhook jest przed `express.json`?

Webhook, JSON, sesja, routery API, 404 dla API, strony publiczne, obsługa błędów. Webhook potrzebuje surowych bajtów treści do weryfikacji podpisu Stripe (rozdz. [6.2](#62-backendsrcappjs-składanie-aplikacji)).

#### 10. Jak działa logowanie i gdzie przechowywana jest sesja?

Hasło jest porównywane ze skrótem bcrypt, a potem `regenerate` tworzy nową sesję z `userId` w tabeli `session`. Przeglądarka dostaje podpisane ciasteczko `httpOnly` (rozdz. [6.4](#64-backendsrcmiddlewaresessionjs-sesje), [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje), [7.2](#72-routesauthjs-apiauth)).

#### 11. Po co jest `DUMMY_HASH`?

Żeby logowanie na nieistniejący e-mail trwało tyle samo co na istniejący. Bez tego po czasie odpowiedzi dałoby się sprawdzać, czy konto istnieje (rozdz. [7.2](#72-routesauthjs-apiauth)).

#### 12. Dlaczego hasło może mieć najwyżej 72 bajty?

Bcrypt bierze pod uwagę tylko pierwsze 72 bajty. Liczymy bajty, bo polskie znaki zajmują po 2 (rozdz. [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje)).

#### 13. Jak aplikacja chroni się przed CSRF?

Ciasteczko `SameSite=Lax` nie jest wysyłane przy żądaniach z obcych stron. API przyjmuje tylko JSON, a aplikacja i API są pod jednym adresem (rozdz. [6.4](#64-backendsrcmiddlewaresessionjs-sesje)).

#### 14. Jak backend pilnuje, żeby nikt nie edytował cudzej strony?

Każde zapytanie o stronę ma w `where` warunek `user_id` zalogowanego użytkownika. Cudza strona daje 404 (rozdz. [7.1](#71-wspólny-wzorzec-trasy)).

#### 15. Co się dzieje przy zmianie hasła?

Weryfikacja obecnego hasła, zapis nowego skrótu, usunięcie innych sesji i utworzenie bieżącej na nowo (rozdz. [7.3](#73-routesaccountjs-apiaccount)).

#### 16. Dlaczego usuwanie konta zaczyna się od Stripe?

Żeby nie usunąć konta, gdy anulowanie subskrypcji się nie uda. Inaczej Stripe dalej pobierałby opłaty za nieistniejące konto (rozdz. [7.3](#73-routesaccountjs-apiaccount)).

#### 17. Jak działają limity żądań i dlaczego są dwa przy logowaniu?

`express-rate-limit` liczy żądania na klucz w oknie czasu. Limit na IP chroni przed jednym atakującym, a limit na e-mail chroni konto przed atakiem z wielu adresów (rozdz. [6.7](#67-backendsrcmiddlewarelimitersjs-limity-żądań)).

#### 18. Co oznaczają kody `P2002`, `P2025`, `P2034`?

Naruszenie unikalności, brak rekordu do zmiany i konflikt transakcji `Serializable` (rozdz. [7.1](#71-wspólny-wzorzec-trasy)).

## Frontend i edytor

#### 19. Jak działa `ProtectedRoute` i czy jest zabezpieczeniem?

Czeka na `/auth/me` i przekierowuje niezalogowanych na logowanie z parametrem `next`. To tylko wygoda, bo prawdziwą ochroną jest `requireAuth` na backendzie (rozdz. [9.5](#95-logowanie-po-stronie-frontendu)).

#### 20. Po co funkcja `safePath`?

Chroni przed open redirect. Po zalogowaniu można przejść tylko do ścieżki wewnątrz aplikacji (rozdz. [9.5](#95-logowanie-po-stronie-frontendu)).

#### 21. Jak edytor buduje formularz dla różnych szablonów?

`PageEdit` grupuje `template.fields` w sekcje i dla każdego pola wybiera komponent z `fieldTypes` według `type`. Wartość odczytuje `getIn`, a zmiana idzie akcją `set` ze ścieżką pola (rozdz. [11.7](#117-pageeditjsx-formularz-z-definicji)).

#### 22. Dlaczego `setIn` kopiuje obiekty zamiast je zmieniać?

React wykrywa zmiany po odwołaniu, a reducer musi zwracać nowy stan. Kopiowana jest tylko ścieżka do zmienianej wartości (rozdz. [11.3](#113-contentstatejs-operacje-na-treści)).

#### 23. Co robi `withDefaults` i dlaczego jest ważne?

Głęboko łączy treść domyślną szablonu z zapisaną. Nowe pola szablonu pojawiają się w starych stronach bez migracji danych. Tablice nie są łączone (rozdz. [11.3](#113-contentstatejs-operacje-na-treści)).

#### 24. Jak działa autozapis?

Debounce 1 s: każda zmiana kasuje poprzedni timer, a po sekundzie przerwy idzie `PATCH`. Nowa strona powstaje przy pierwszej zmianie (`ensurePageId`). Przy wyjściu z edytora oczekująca zmiana jest wysyłana od razu, a przy zamykaniu karty przeglądarka ostrzega (rozdz. [11.5](#115-useautosavejs-automatyczny-zapis)).

#### 25. Co to są „leniwe szkice” i jak `ensurePageId` zapobiega podwójnemu tworzeniu strony?

Strona w bazie powstaje dopiero przy pierwszej zmianie. Trwające tworzenie jest zapamiętane w `creatingRef`, więc równoległe wywołania dostają tę samą obietnicę (rozdz. [11.5](#115-useautosavejs-automatyczny-zapis)).

#### 26. Dlaczego podgląd jest w `<iframe>` i jak trafia do niego komponent?

Izolacja stylów i prawdziwe zapytania `@media` dla szerokości ramki. Komponent trafia do `body` ramki przez `createPortal`, więc zostaje w tym samym drzewie React (rozdz. [11.10](#1110-previewframejsx-podgląd-w-ramce)).

#### 27. Jak przebiega upload zdjęcia?

Zmniejszenie do 1600 px i zapis jako WebP w przeglądarce, potem `ensurePageId`, podpisany adres z backendu, `PUT` prosto do R2 i wstawienie publicznego adresu do treści (rozdz. [11.9](#119-imagefieldjsx-wgrywanie-zdjęć), [13.4](#134-zdjęcia-i-pliki-w-r2)).

#### 28. Jak działa przełączanie języka?

Język to zmienna w module `lang.js`, zapamiętana w `localStorage`. `t('grupa.klucz')` schodzi po kropkach w obiekcie tekstów bieżącego języka i podstawia wartości w miejsca `{nazwa}`. `setLang` zmienia zmienną i powiadamia słuchaczy, a komponenty zapisane przez `useLang` (`useSyncExternalStore`) rysują się na nowo (rozdz. [9.9](#99-dwujęzyczność-srclang)).

#### 29. Co nie jest tłumaczone i dlaczego?

Komunikaty backendu (backend zawsze odpowiada po polsku), etykiety pól z definicji szablonów (używa ich też paczka SSR) i nazwy szablonów z bazy. Rozwiązaniem byłyby kody błędów zamiast zdań i klucze tłumaczeń w definicjach (rozdz. [9.9](#99-dwujęzyczność-srclang)).

## Publikacja i płatności

#### 30. Opisz publikację od kliknięcia do wyświetlenia strony gościowi.

Sprawdzenie adresu, `POST /publish`, transakcja `Serializable` z kontrolą limitu, `renderPage` → HTML, zapis w `published_html`. Gość: nginx → Express → odczyt kolumny → HTML z CSP i cache 60 s (rozdz. [13.1](#131-publikacja-strony-i-ssr)).

#### 31. Dlaczego HTML jest generowany przy publikacji, a nie przy każdym wejściu?

Szybkość, SEO, bezpieczeństwo bez skryptów, niezależność od zmian w aplikacji i małe obciążenie serwera (rozdz. [13.1](#131-publikacja-strony-i-ssr)).

#### 32. Co robi nagłówek CSP opublikowanej strony?

Blokuje wszystko oprócz obrazków HTTPS, stylów wbudowanych i Google Fonts. W szczególności nie pozwala wykonać żadnego skryptu ani wysłać formularza (rozdz. [7.9](#79-routessitejs-serwowanie-opublikowanych-stron)).

#### 33. Opisz pierwszy zakup planu.

`POST /checkout` tworzy klienta i sesję Checkout. Użytkownik płaci u Stripe. Webhook wywołuje `syncCustomer`, a powrót na `/account?tab=plan&checkout=success` dodatkowo uruchamia `POST /sync` (rozdz. [13.2](#132-płatności-od-początku-do-końca)).

#### 34. Czym różni się podwyższenie od obniżenia planu?

Podwyższenie działa od razu z proporcjonalną dopłatą (`always_invoice`, 402 przy 3-D Secure). Obniżenie jest planowane harmonogramem na początek następnego okresu (rozdz. [8.3](#83-routesbillingjs-apibilling)).

#### 35. Dlaczego webhook tylko wywołuje `syncCustomer`?

Pełna synchronizacja jest idempotentna i odporna na kolejność, duplikaty i zgubione zdarzenia (rozdz. [8.4](#84-routeswebhookjs-powiadomienia-od-stripe)).

#### 36. Co się dzieje ze stronami po obniżeniu planu?

`enforcePlanLimits`: zostają strony opublikowane najwcześniej, nadmiarowe wracają do szkiców. Szkice ponad 5 dostają datę usunięcia za 14 dni, widoczną w panelu konta. Zadanie okresowe usuwa je po terminie (rozdz. [6.12](#612-backendsrcutilslimitsjs-egzekwowanie-limitów), [13.3](#133-limity-planów-i-okres-karencji)).

#### 37. Po co klucz idempotencji przy tworzeniu klienta Stripe i dlaczego zawiera datę utworzenia konta?

Ponowione żądanie nie utworzy drugiego klienta. Data sprawia, że klucz jest unikalny także wtedy, gdy ten sam numer użytkownika istnieje w innej bazie (rozdz. [8.2](#82-backendsrcstripejs-i-backendsrcbillingjs)).

## Wdrożenie

#### 38. Jak wygląda Dockerfile i po co trzy etapy?

`frontend` buduje aplikację i paczkę SSR, `app` to backend z paczką, `web` to nginx z plikami aplikacji. Gotowe obrazy nie zawierają narzędzi budowania (rozdz. [14.2](#142-dockerfile-trzy-etapy-budowania)).

#### 39. Dlaczego baza nie jest dostępna z internetu?

Kontenery `db` i `app` nie mają opublikowanych portów. Ruch przechodzi tylko przez nginx, a zapora przepuszcza wyłącznie SSH, HTTP i HTTPS (rozdz. [14.1](#141-infrastruktura), [14.3](#143-docker-composeyml-trzy-kontenery)).

#### 40. Jak odnawia się certyfikat HTTPS?

Certbot w trybie webroot odnawia go automatycznie. Weryfikacja odbywa się przez `/.well-known/acme-challenge/` na porcie 80. Deploy hook kopiuje pliki do `./certs` i przeładowuje nginx (rozdz. [14.5](#145-certyfikat-https-lets-encrypt)).

#### 41. Jak wdrożyć nową wersję?

Na serwerze `git pull` i `docker compose up -d --build`. Zmiany schematu bazy wymagają `prisma db push` w kontenerze `app` (rozdz. [14.7](#147-wdrożenie-nowej-wersji)).

#### 42. Jakie są najważniejsze ograniczenia projektu?

Brak resetu hasła i weryfikacji e-maila, brak testów automatycznych, osierocone pliki w R2, opublikowane strony nie odświeżają się po zmianie szablonu, jedna instancja serwera (rozdz. [17](#17-ograniczenia-i-kierunki-rozwoju)).

# 19. Słownik pojęć

| Pojęcie | Znaczenie |
|---|---|
| **3-D Secure** | Dodatkowe potwierdzenie płatności kartą w aplikacji banku |
| **API** | Interfejs, przez który programy się komunikują. U nas: adresy `/api/...` zwracające JSON |
| **bcrypt** | Algorytm haszowania haseł, celowo wolny, z wbudowaną losową solą |
| **Bucket** | „Wiadro” na pliki w magazynie obiektów (S3, R2) |
| **Cache** | Przechowywanie kopii odpowiedzi, żeby nie pobierać jej ponownie |
| **CDN** | Sieć serwerów dostarczających pliki z miejsca bliskiego użytkownikowi |
| **Ciasteczko (cookie)** | Mała porcja danych, którą przeglądarka dołącza do żądań do danej domeny |
| **Code splitting** | Dzielenie kodu aplikacji na części pobierane, gdy są potrzebne |
| **Context (React)** | Przekazywanie danych głęboko w drzewo komponentów bez podawania przez każdy poziom |
| **CORS** | Mechanizm przeglądarki kontrolujący żądania JavaScriptu do innych domen |
| **cron** | Systemowy harmonogram uruchamiania poleceń o stałych porach |
| **CSP** | Content-Security-Policy: nagłówek określający, skąd strona może ładować zasoby |
| **CSRF** | Atak polegający na wysłaniu żądania w imieniu zalogowanego użytkownika z obcej strony |
| **CSS Modules** | Pliki CSS, w których nazwy klas są automatycznie unikalne |
| **Debounce** | Wykonanie akcji dopiero po przerwie w serii zdarzeń (np. zapis po sekundzie bez pisania) |
| **Docker, obraz, kontener, wolumen** | Obraz to „przepis” z aplikacją i zależnościami. Kontener to uruchomiony obraz. Wolumen to trwałe miejsce na dane poza kontenerem |
| **EXIF** | Metadane zdjęcia: aparat, data, często współrzędne GPS |
| **Hash (skrót)** | Jednokierunkowe przekształcenie danych. Ze skrótu nie da się odtworzyć hasła |
| **Hydracja** | „Ożywienie” HTML wygenerowanego na serwerze przez React w przeglądarce. Opublikowane strony PageCraft jej nie potrzebują |
| **i18n** | Internacjonalizacja: przygotowanie aplikacji do wielu języków |
| **Idempotencja** | Właściwość operacji: wykonana wiele razy daje ten sam efekt co raz |
| **IDOR** | Dostęp do cudzego zasobu przez podanie jego identyfikatora |
| **iframe** | Element HTML osadzający osobny dokument w stronie |
| **Indeks częściowy** | Indeks bazy obejmujący tylko wiersze spełniające warunek |
| **Middleware** | Funkcja w Express, przez którą przechodzi żądanie przed trasą |
| **Niemutowalność** | Zmiana danych przez tworzenie nowej kopii zamiast modyfikacji oryginału |
| **Open Graph** | Znaczniki meta (`og:title`, `og:image`) dla podglądów linków w serwisach społecznościowych |
| **Open redirect** | Luka pozwalająca przekierować użytkownika z zaufanej strony na obcą |
| **ORM** | Narzędzie do pracy z bazą przez obiekty zamiast ręcznego SQL (u nas Prisma) |
| **PCI DSS** | Standard bezpieczeństwa danych kart płatniczych |
| **Portal (React)** | Rysowanie komponentu w innym miejscu DOM niż jego rodzic |
| **Presigned URL** | Adres z podpisem, który daje czasowe pozwolenie na jedną operację na pliku |
| **Proration** | Proporcjonalne rozliczenie zmiany planu w trakcie okresu |
| **Rate limiting** | Ograniczanie liczby żądań w czasie |
| **Reducer** | Funkcja `(stan, akcja) → nowy stan` |
| **Reverse proxy** | Serwer przyjmujący żądania i przekazujący je do aplikacji za nim (u nas nginx) |
| **Serializable** | Najwyższy poziom izolacji transakcji: wynik jak przy wykonaniu jednej po drugiej |
| **Sesja** | Dane o zalogowanym użytkowniku po stronie serwera, wskazywane przez ciasteczko |
| **Session fixation** | Atak polegający na podrzuceniu ofierze znanego identyfikatora sesji |
| **Slug** | Przyjazna część adresu URL, np. `bistro-pod-lipa` |
| **SPA** | Single Page Application: aplikacja przełączająca widoki bez przeładowania strony |
| **SSR** | Server-Side Rendering: generowanie HTML komponentów po stronie serwera |
| **TLS / HTTPS** | Szyfrowanie połączenia między przeglądarką a serwerem |
| **UFW** | Prosta zapora sieciowa w Ubuntu |
| **Upsert** | „Zaktualizuj, a jeśli nie istnieje, wstaw” |
| **View Transitions API** | Funkcja przeglądarki do animowania przejść między stanami strony |
| **VPS** | Wirtualny serwer prywatny wynajmowany u dostawcy |
| **Webhook** | Żądanie HTTP wysyłane przez zewnętrzną usługę, gdy coś się wydarzy |
| **WebP** | Nowoczesny format obrazów, mniejszy od JPEG przy podobnej jakości |
| **XSS** | Wstrzyknięcie złośliwego skryptu do strony oglądanej przez innych |

# 20. Plan przepisywania

Ten rozdział to plan pracy nad wersją `praca`: w jakiej kolejności przepisywać pliki, które można zostawić, na co uważać w każdym z nich. Na końcu jest checklista do odhaczania. Rozdział jest napisany pod obecny kod; jeśli po drodze coś uprościsz, wykreśl odpowiednie wiersze.

## 20.1 Zasady

1. **Najpierw zrozum, potem pisz.** Otwórz plik i odpowiadający mu podrozdział wiki. Odpowiedz sobie na dwa pytania: co ten plik ma robić (wejście, wyjście, skutki uboczne) i dlaczego jest zrobiony właśnie tak.
2. **Pisz od zera z zamkniętym oryginałem.** Własne nazwy zmiennych, własna kolejność, własny podział na funkcje. Wolno pisać prościej niż w oryginale. Liczy się to samo zachowanie, a nie ten sam tekst.
3. **Sprawdź działanie, dopiero potem porównaj.** Uruchom aplikację i przejdź scenariusz, którego plik dotyczy (lista scenariuszy w 20.5). Dopiero na końcu zerknij na oryginał, czy nie pominąłeś jakiegoś przypadku (np. walidacji albo kodu błędu).
4. **Mały commit po każdym pliku albo grupie plików**, z polskim opisem tego, co zrobiłeś. Historia commitów sama pokazuje, jak powstawała aplikacja.
5. **Notatki do pracy pisemnej od razu.** Po każdym etapie zapisz 3–5 zdań „jak to działa”. Z tych notatek powstaną rozdziały o implementacji.

## 20.2 Gdzie przepisywać: nowe repozytorium od początku

Wygodniej i czyściej jest założyć **nowe repozytorium na samym początku**, a nie na końcu:

1. Utwórz nowy folder i repozytorium (np. `pagecraft-praca`).
2. Skopiuj do niego tylko pliki z grupy A (niżej): konfigurację, schemat bazy, dane startowe, pliki z `public/`.
3. Każdy przepisany plik pisz już w nowym folderze. Obecny folder (gałąź `praca`) służy jako ściąga i punkt odniesienia.
4. Aplikacja ożywa stopniowo: najpierw backend z logowaniem (można go testować plikiem `.http` albo Postmanem), potem kolejne trasy, potem frontend.

Dzięki temu nowe repozytorium nigdy nie zawiera kodu, którego nie napisałeś, a historia commitów pokazuje drogę od pustego projektu do działającej aplikacji. Wersja biznesowa zostaje nietknięta w starym repozytorium (tag `business-v1`).

## 20.3 Grupy plików

### A. Zostaw: konfiguracja i dane (tylko zrozum każdą linijkę)

| Plik | Co musisz umieć powiedzieć |
|---|---|
| `backend/package.json`, `frontend/frontend/package.json`, lockfile'y | Po co jest każda zależność. Lockfile'y generuje `npm install`, więc ich się nie przepisuje |
| `vite.config.js`, `eslint.config.js` | Proxy `/api`, budowanie paczki SSR (rozdz. [9.1](#91-viteconfigjs-i-eslintconfigjs)) |
| `prisma7.config.ts`, `schema.prisma` | To Twój projekt bazy. Każda tabela, kolumna, relacja i indeks (rozdz. [5](#5-baza-danych)) |
| `seed.sql` | Dlaczego `ON CONFLICT DO NOTHING` dla planów, a `DO UPDATE` dla szablonów (rozdz. [5.6](#56-dane-startowe-backendprismaseedsql)) |
| `.env.example`, `.gitignore`, `.dockerignore` | Które zmienne są sekretami i dlaczego `.env` nie trafia do gita (rozdz. [4](#4-uruchomienie-i-konfiguracja)) |
| `Dockerfile`, `docker-compose.yml`, `nginx/default.conf` | Trzy etapy budowania, trzy kontenery, które adresy obsługuje nginx (rozdz. [14](#14-wdrożenie-produkcja)). Są krótkie, więc możesz je też przepisać |
| `index.html`, `public/*` | Pliki statyczne: logo, miniatury, zrzuty |

`README.md` napisz sam od zera: czym jest projekt, jak go uruchomić.

### B. Rdzeń: przepisz koniecznie (o to będą pytać)

Kolejność od dołu do góry, żeby po każdym etapie coś działało i dało się to sprawdzić.

| Etap | Pliki | Linii | Co musisz rozumieć, na co uważać |
|---|---|---|---|
| 1. Start serwera | `index.js`, `db.js`, `app.js`, `middleware/errors.js`, `middleware/requireAuth.js`, `middleware/session.js` | ~100 | Kolejność middleware. **Webhook Stripe musi być przed `express.json`** (surowe body do podpisu). `trust proxy` tylko na produkcji. Ustawienia ciasteczka: `httpOnly`, `sameSite`, `secure` (rozdz. [6.1](#61-backendindexjs-start-serwera)–[6.6](#66-backendsrcmiddlewareerrorsjs)) |
| 2. Limity żądań | `middleware/limiters.js` | 26 | Okno, limit, klucz (IP albo użytkownik), `skipSuccessfulRequests` (rozdz. [6.7](#67-backendsrcmiddlewarelimitersjs-limity-żądań)) |
| 3. Użytkownicy i logowanie | `utils/users.js`, `routes/auth.js` | 230 | bcrypt i limit 72 bajtów hasła, normalizacja e-maila, `regenerate` sesji po zalogowaniu, `DUMMY_HASH` i jeden komunikat dla złego e-maila i hasła, obsługa `P2002` (rozdz. [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje), [7.2](#72-routesauthjs-apiauth)) |
| 4. Pomocnicze | `utils/ids.js`, `utils/slugs.js`, `utils/plans.js` | 85 | Format adresu i adresy zarezerwowane. `getCurrentPlan` z parametrem `db`, żeby działał w transakcji (rozdz. [6.8](#68-backendsrcutilsidsjs)–[6.11](#611-backendsrcutilsplansjs-jaki-plan-ma-użytkownik)) |
| 5. Proste trasy | `routes/templates.js`, `routes/plans.js`, `routes/slugs.js` | 80 | `publicPlan` bez `stripe_price_id`. Sprawdzanie adresu z pominięciem własnej strony (`pageId`) (rozdz. [7.5](#75-routesslugsjs-get-apislugscheck)–[7.6](#76-routestemplatesjs-i-routesplansjs)) |
| 6. **Strony** | `routes/pages.js` | 306 | Każde zapytanie z `user_id` (ochrona przed IDOR). Limit 5 szkiców. Publikacja w transakcji `Serializable`, błąd `P2034`, kod `PLAN_LIMIT`. `Prisma.DbNull` dla JSON (rozdz. [7.4](#74-routespagesjs-apipages)) |
| 7. **Publikacja i SSR** | `ssr/renderPage.jsx`, `render.js`, `routes/site.js` | 145 | `renderToStaticMarkup`, CSS szablonu w `<style>`, tylko użyte czcionki, `escapeHtml` w `<head>`, nagłówek CSP. Paczkę SSR trzeba przebudować po każdej zmianie szablonu (rozdz. [7.9](#79-routessitejs-serwowanie-opublikowanych-stron)–[7.10](#710-backendsrcrenderjs-wywołanie-paczki-ssr), [13.1](#131-publikacja-strony-i-ssr)) |
| 8. Zdjęcia | `storage.js`, `routes/uploads.js` | 105 | Podpisany adres na 5 minut, typ pliku w podpisie, losowa nazwa w katalogu strony, usuwanie katalogu przy usunięciu strony i konta (rozdz. [7.7](#77-routesuploadsjs-post-apiuploadspresign)–[7.8](#78-backendsrcstoragejs-pliki-w-cloudflare-r2), [13.4](#134-zdjęcia-i-pliki-w-r2)) |
| 9. Limity planów | `utils/limits.js`, `jobs.js` | 97 | Twój projekt okresu karencji: które strony wracają do szkiców, 14 dni na szkice ponad limit. `$executeRaw`, żeby nie ruszać `updated_at` (rozdz. [6.12](#612-backendsrcutilslimitsjs-egzekwowanie-limitów), [8.5](#85-backendsrcjobsjs-zadania-co-godzinę), [13.3](#133-limity-planów-i-okres-karencji)) |
| 10. Płatności | `stripe.js`, `billing.js`, `routes/billing.js`, `routes/webhook.js` | 350 | Stripe jako źródło prawdy, `syncCustomer` idempotentny, klucz idempotencji klienta, obniżenie harmonogramem, podwyższenie z `always_invoice` i 402, weryfikacja podpisu webhooka (rozdz. [8](#8-backend-płatności-i-zadania-okresowe)) |
| 11. Konto | `routes/account.js` | 184 | Hasło przy operacjach wrażliwych, wylogowanie innych urządzeń po zmianie hasła, kolejność przy usuwaniu konta: Stripe → transakcja w bazie → pliki w R2 → sesje (rozdz. [7.3](#73-routesaccountjs-apiaccount)) |
| 12. Front: podstawy | `main.jsx`, `App.jsx`, `api/client.js`, `api/errors.js`, `site.js`, `context/AuthContext.jsx`, `ProtectedRoute.jsx` | 130 | Trasy i `AppLayout` z `<Outlet />`. `isAuthLoading`, żeby nie przekierować zalogowanego. Przy okazji możesz naprawić błąd lintera: przenieś `useAuth` do osobnego pliku (rozdz. [9.3](#93-srcmainjsx-punkt-startowy)–[9.6](#96-komunikacja-z-api)) |
| 13. Szablony | `templates/registry.js`, `seo.js`, `maps.js`, `assets.js`, `themeOptions.js`, `themeOptions.css`, `fonts.js`, potem po kolei 5 szablonów (definicja, JSX, CSS) | 240 + ok. 600 na szablon | Definicja jako dane, z których powstaje formularz. Import CSS z `?inline`. Komponent szablonu bez stanu i efektów, żeby działał w SSR. Zacznij od jednego szablonu w całości i sprawdź go w edytorze i po publikacji (rozdz. [10](#10-szablony-stron)) |
| 14. **Edytor** | `contentState.js`, `editorContext.js`, `useAutosave.js`, `EditorPage.jsx`, `Editor.jsx`, `PageEdit.jsx`, `PreviewFrame.jsx`, `PublishModal.jsx` | 690 | `useReducer` i niemutujące `setIn`. `withDefaults` przy starcie. „Leniwy szkic”: strona powstaje przy pierwszej zmianie (`ensurePageId`). Opóźniony zapis (debounce). Podgląd w `<iframe>` przez portal (rozdz. [11](#11-edytor)) |
| 15. Pola edytora | `fields/fieldTypes.js` i 10 komponentów pól | 530 | Pole dostaje `value` i zgłasza nową wartość przez `onChange`, nic nie wie o ścieżkach. `ImageField`: zmniejszenie w przeglądarce, podpisany adres, `PUT` do R2 (rozdz. [11.8](#118-pola-formularza-fields)–[11.9](#119-imagefieldjsx-wgrywanie-zdjęć)) |
| 16. Style edytora | `editor.css` | 1279 | Napisz od zera, po swojemu, z flexem. Spokojnie zmieścisz się w kilkuset liniach. Zostaw przedrostek `ed-` i zmienne `--ui-*` (rozdz. [11.12](#1112-editorcss-układ)) |

### C. Prosty interfejs: przepisz szybko

| Pliki | Linii | Uwagi |
|---|---|---|
| `lang/lang.js`, `lang/LangButton.jsx` | 46 | Krótkie, ale warto rozumieć `useSyncExternalStore` (rozdz. [9.9](#99-dwujęzyczność-srclang)) |
| `lang/translations.js` | 532 | To dane. Teksty możesz zostawić i poprawić po swojemu, ważne, żeby obie wersje miały te same klucze |
| `assets/components/AppLayout.jsx` | 82 | Nawigacja, stopka, logo (rozdz. [9.7](#97-srcassetscomponentsapplayoutjsx-nawigacja-i-stopka)) |
| `pages/home/Home.jsx`, `home.css` | 413 | Układ z Twojej pierwszej strony głównej z lipca 2026, z prawdziwymi danymi (rozdz. [12.1](#121-srcpageshomehomejsx-strona-główna-)) |
| `pages/auth/AuthPage.jsx`, `auth.css` | 172 | Jeden komponent dla logowania i rejestracji, `safePath` (rozdz. [12.2](#122-srcpagesauthauthpagejsx-logowanie-i-rejestracja)) |
| `pages/templateGallery/TemplateGallery.jsx`, `templateGallery.css` | 134 | Rozdz. 12.3 |
| `pages/account/*` (`Account`, `PagesTab`, `PlanTab`, `SettingsTab`, `format.js`, `account.css`) | 705 | `PlanTab` ma najwięcej logiki: decyzja po kliknięciu planu i powrót ze Stripe (rozdz. [12.4](#124-accountjsx-panel-konta-account)–[12.8](#128-formatjs-formatowanie-dat-cen-i-nazw-planów)) |
| `index.css` | 545 | Zmienne i klasy wspólne. Wartości kolorów pochodzą z Twojego CSS z lipca, ale układ pliku jest nowy (rozdz. [9.10](#910-jak-zorganizowane-są-style)) |

Pliki z grupy C też były pisane z pomocą AI (wersja `praca` powstawała w grudniu), więc je również przepisz. Są krótkie i proste, więc to zajmie najmniej czasu.

### D. Do usunięcia albo poprawienia przy okazji

- `backend/test.http`: zawiera nieaktualne żądanie `GET /public/pages/...`. Zrób własny plik z żądaniami, których używasz do testów.
- Błąd ESLint w `AuthContext.jsx`: znika po przeniesieniu hooka `useAuth` do osobnego pliku.
- `PlanTab.jsx`: efekt synchronizacji po powrocie ze Stripe nie ma flagi `ignore`, a w trybie deweloperskim (`StrictMode`) wykonuje się dwa razy. Działa poprawnie, bo synchronizacja jest idempotentna, ale przy przepisywaniu dodaj flagę jak w innych efektach.

## 20.4 Możliwe uproszczenia (do rozważenia)

Jeśli zabraknie czasu, te elementy można usunąć bez szkody dla tematu pracy. Każdy oznacza mniej kodu do przepisania i mniej do tłumaczenia na obronie.

| Uproszczenie | Co wylatuje | Oszczędność |
|---|---|---|
| Mniej szablonów (np. 3 zamiast 5) | Katalogi dwóch szablonów, wiersze w `seed.sql`, wpisy w `registry.js` | ok. 1200 linii |
| Edytor bez sekcji „Efekty” | `EFFECT_FIELDS` i `themeAttributes` w `themeOptions.js`, `themeOptions.css`, `ChoiceField` | ok. 150 linii + CSS szablonów |
| Bez stylizowanego tekstu i presetów | `StyledTextField`, `PresetField`, pola `presets` w definicjach | ok. 150 linii |
| Zmiana planu tylko przez panel Stripe | `PUT /subscription`, `DELETE /scheduled-change`, `scheduleChange`, `releaseSchedule`, `readScheduled`, kolumny `scheduled_*`, część `PlanTab` | ok. 200 linii |

Przy ostatnim uproszczeniu zmianę planu robi użytkownik w panelu klienta Stripe (trzeba tam włączyć zmianę planu), webhook wywołuje `syncCustomer`, a `enforcePlanLimits` i tak dopasowuje strony do nowego planu. Twój mechanizm okresu karencji zostaje bez zmian.

## 20.5 Jak sprawdzić, że wszystko działa

Po każdym etapie przejdź scenariusze, których dotyczy:

| Scenariusz | Etapy |
|---|---|
| Rejestracja, wylogowanie, logowanie, „Nie wylogowuj mnie” | 1–3, 12 |
| Błędne logowanie 21 razy: komunikat o limicie | 2–3 |
| Wybór szablonu przez gościa: rejestracja i od razu edytor | 3, 12, 13, 14 |
| Edycja: status „Zapisano” po sekundzie, odświeżenie strony nie gubi zmian | 6, 14 |
| Wgranie zdjęcia, widoczne w podglądzie i po publikacji | 8, 15 |
| Publikacja na planie Free: komunikat o limicie z linkiem do planów | 6, 7 |
| Zakup planu w trybie testowym Stripe (karta `4242 4242 4242 4242`) i publikacja | 7, 10 |
| Adres zajęty, zarezerwowany (`admin`) i niepoprawny | 4, 5 |
| Obniżenie planu: komunikat o zaplanowanej zmianie i „Cofnij zmianę” | 10, C |
| Szósty szkic: odmowa utworzenia strony | 6 |
| Zmiana e-maila i hasła, usunięcie konta | 11, C |
| Przełączenie języka na EN i z powrotem | C |
| Widok na telefonie: strona główna, galeria, edytor (formularz i podgląd na przemian) | C, 16 |
| `npm run lint` bez błędów, `npm run build` i `npm run build:ssr` bez błędów | wszystkie |

## 20.6 Checklista

Wydrukuj albo odhaczaj w kopii pliku. Kolumna „Notatka” to miejsce na zapisanie, że do danego pliku jest już tekst do pracy pisemnej.

| Gotowe | Plik | Grupa | Notatka |
|---|---|---|---|
| ☐ | `backend/index.js` | B1 | ☐ |
| ☐ | `backend/src/db.js` | B1 | ☐ |
| ☐ | `backend/src/app.js` | B1 | ☐ |
| ☐ | `backend/src/middleware/errors.js` | B1 | ☐ |
| ☐ | `backend/src/middleware/requireAuth.js` | B1 | ☐ |
| ☐ | `backend/src/middleware/session.js` | B1 | ☐ |
| ☐ | `backend/src/middleware/limiters.js` | B2 | ☐ |
| ☐ | `backend/src/utils/users.js` | B3 | ☐ |
| ☐ | `backend/src/routes/auth.js` | B3 | ☐ |
| ☐ | `backend/src/utils/ids.js` | B4 | ☐ |
| ☐ | `backend/src/utils/slugs.js` | B4 | ☐ |
| ☐ | `backend/src/utils/plans.js` | B4 | ☐ |
| ☐ | `backend/src/routes/templates.js` | B5 | ☐ |
| ☐ | `backend/src/routes/plans.js` | B5 | ☐ |
| ☐ | `backend/src/routes/slugs.js` | B5 | ☐ |
| ☐ | `backend/src/routes/pages.js` | B6 | ☐ |
| ☐ | `frontend/frontend/src/ssr/renderPage.jsx` | B7 | ☐ |
| ☐ | `backend/src/render.js` | B7 | ☐ |
| ☐ | `backend/src/routes/site.js` | B7 | ☐ |
| ☐ | `backend/src/storage.js` | B8 | ☐ |
| ☐ | `backend/src/routes/uploads.js` | B8 | ☐ |
| ☐ | `backend/src/utils/limits.js` | B9 | ☐ |
| ☐ | `backend/src/jobs.js` | B9 | ☐ |
| ☐ | `backend/src/stripe.js` | B10 | ☐ |
| ☐ | `backend/src/billing.js` | B10 | ☐ |
| ☐ | `backend/src/routes/billing.js` | B10 | ☐ |
| ☐ | `backend/src/routes/webhook.js` | B10 | ☐ |
| ☐ | `backend/src/routes/account.js` | B11 | ☐ |
| ☐ | `src/main.jsx` | B12 | ☐ |
| ☐ | `src/App.jsx` | B12 | ☐ |
| ☐ | `src/api/client.js`, `src/api/errors.js` | B12 | ☐ |
| ☐ | `src/site.js` | B12 | ☐ |
| ☐ | `src/context/AuthContext.jsx` | B12 | ☐ |
| ☐ | `src/assets/components/ProtectedRoute.jsx` | B12 | ☐ |
| ☐ | `src/assets/shared/fonts.js` | B13 | ☐ |
| ☐ | `src/pages/templates/registry.js` | B13 | ☐ |
| ☐ | `src/pages/templates/seo.js`, `maps.js`, `assets.js` | B13 | ☐ |
| ☐ | `src/pages/templates/themeOptions.js`, `themeOptions.css` | B13 | ☐ |
| ☐ | szablon `portfolioMinimal/` (definicja, JSX, CSS) | B13 | ☐ |
| ☐ | szablon `localBusiness/` | B13 | ☐ |
| ☐ | szablon `bistro/` | B13 | ☐ |
| ☐ | szablon `eventInvite/` | B13 | ☐ |
| ☐ | szablon `resumeClassic/` | B13 | ☐ |
| ☐ | `src/pages/editor/contentState.js` | B14 | ☐ |
| ☐ | `src/pages/editor/editorContext.js` | B14 | ☐ |
| ☐ | `src/pages/editor/useAutosave.js` | B14 | ☐ |
| ☐ | `src/pages/editor/EditorPage.jsx` | B14 | ☐ |
| ☐ | `src/pages/editor/Editor.jsx` | B14 | ☐ |
| ☐ | `src/pages/editor/PageEdit.jsx` | B14 | ☐ |
| ☐ | `src/pages/editor/PreviewFrame.jsx` | B14 | ☐ |
| ☐ | `src/pages/editor/PublishModal.jsx` | B14 | ☐ |
| ☐ | `src/pages/editor/fields/fieldTypes.js` | B15 | ☐ |
| ☐ | `fields/TextField.jsx`, `TextareaField.jsx`, `ColorField.jsx`, `FontField.jsx` | B15 | ☐ |
| ☐ | `fields/ChoiceField.jsx`, `PresetField.jsx`, `StyledTextField.jsx` | B15 | ☐ |
| ☐ | `fields/LinksField.jsx`, `ListField.jsx` | B15 | ☐ |
| ☐ | `fields/ImageField.jsx` | B15 | ☐ |
| ☐ | `src/pages/editor/editor.css` | B16 | ☐ |
| ☐ | `src/lang/lang.js`, `LangButton.jsx`, `translations.js` | C | ☐ |
| ☐ | `src/assets/components/AppLayout.jsx` | C | ☐ |
| ☐ | `src/index.css` | C | ☐ |
| ☐ | `src/pages/home/Home.jsx`, `home.css` | C | ☐ |
| ☐ | `src/pages/auth/AuthPage.jsx`, `auth.css` | C | ☐ |
| ☐ | `src/pages/templateGallery/TemplateGallery.jsx`, `templateGallery.css` | C | ☐ |
| ☐ | `src/pages/account/Account.jsx`, `account.css` | C | ☐ |
| ☐ | `src/pages/account/PagesTab.jsx` | C | ☐ |
| ☐ | `src/pages/account/PlanTab.jsx` | C | ☐ |
| ☐ | `src/pages/account/SettingsTab.jsx` | C | ☐ |
| ☐ | `src/pages/account/format.js` | C | ☐ |
| ☐ | `README.md` (własny) | A | ☐ |
| ☐ | własny plik z żądaniami testowymi zamiast `test.http` | D | ☐ |

# Dodatek: gdzie opisany jest który plik

| Plik | Rozdział |
|---|---|
| `Dockerfile` | [14.2](#142-dockerfile-trzy-etapy-budowania) |
| `docker-compose.yml` | [14.3](#143-docker-composeyml-trzy-kontenery) |
| `nginx/default.conf` | [14.4](#144-nginxdefaultconf) |
| `.gitignore`, `.dockerignore` | [4.6](#46-pliki-ignorowane-przez-git-i-dockera) |
| `backend/index.js` | [6.1](#61-backendindexjs-start-serwera) |
| `backend/package.json` | [4.3](#43-skrypty-npm) |
| `backend/.env.example` | [4.1](#41-zmienne-środowiskowe-backendu) |
| `backend/test.http` | [4.5](#45-plik-backendtesthttp) |
| `backend/prisma7.config.ts`, `backend/prisma/schema.prisma` | [5.2](#52-prisma-jak-to-działa)–[5.5](#55-indeksy) |
| `backend/prisma/seed.sql` | [5.6](#56-dane-startowe-backendprismaseedsql) |
| `backend/src/app.js` | [6.2](#62-backendsrcappjs-składanie-aplikacji) |
| `backend/src/db.js` | [6.3](#63-backendsrcdbjs-połączenie-z-bazą) |
| `backend/src/middleware/session.js` | [6.4](#64-backendsrcmiddlewaresessionjs-sesje) |
| `backend/src/middleware/requireAuth.js` | [6.5](#65-backendsrcmiddlewarerequireauthjs) |
| `backend/src/middleware/errors.js` | [6.6](#66-backendsrcmiddlewareerrorsjs) |
| `backend/src/middleware/limiters.js` | [6.7](#67-backendsrcmiddlewarelimitersjs-limity-żądań) |
| `backend/src/utils/ids.js` | [6.8](#68-backendsrcutilsidsjs) |
| `backend/src/utils/users.js` | [6.9](#69-backendsrcutilsusersjs-hasła-e-maile-sesje) |
| `backend/src/utils/slugs.js` | [6.10](#610-backendsrcutilsslugsjs-adresy-stron) |
| `backend/src/utils/plans.js` | [6.11](#611-backendsrcutilsplansjs-jaki-plan-ma-użytkownik) |
| `backend/src/utils/limits.js` | [6.12](#612-backendsrcutilslimitsjs-egzekwowanie-limitów) |
| `backend/src/routes/auth.js` | [7.2](#72-routesauthjs-apiauth) |
| `backend/src/routes/account.js` | [7.3](#73-routesaccountjs-apiaccount) |
| `backend/src/routes/pages.js` | [7.4](#74-routespagesjs-apipages) |
| `backend/src/routes/slugs.js` | [7.5](#75-routesslugsjs-get-apislugscheck) |
| `backend/src/routes/templates.js`, `backend/src/routes/plans.js` | [7.6](#76-routestemplatesjs-i-routesplansjs) |
| `backend/src/routes/uploads.js` | [7.7](#77-routesuploadsjs-post-apiuploadspresign) |
| `backend/src/storage.js` | [7.8](#78-backendsrcstoragejs-pliki-w-cloudflare-r2) |
| `backend/src/routes/site.js` | [7.9](#79-routessitejs-serwowanie-opublikowanych-stron) |
| `backend/src/render.js` | [7.10](#710-backendsrcrenderjs-wywołanie-paczki-ssr) |
| `backend/src/stripe.js`, `backend/src/billing.js` | [8.2](#82-backendsrcstripejs-i-backendsrcbillingjs) |
| `backend/src/routes/billing.js` | [8.3](#83-routesbillingjs-apibilling) |
| `backend/src/routes/webhook.js` | [8.4](#84-routeswebhookjs-powiadomienia-od-stripe) |
| `backend/src/jobs.js` | [8.5](#85-backendsrcjobsjs-zadania-co-godzinę) |
| `vite.config.js`, `eslint.config.js` | [9.1](#91-viteconfigjs-i-eslintconfigjs) |
| `index.html` | [9.2](#92-indexhtml) |
| `src/main.jsx` | [9.3](#93-srcmainjsx-punkt-startowy) |
| `src/App.jsx` | [9.4](#94-srcappjsx-trasy-aplikacji) |
| `src/context/AuthContext.jsx`, `src/assets/components/ProtectedRoute.jsx` | [9.5](#95-logowanie-po-stronie-frontendu) |
| `src/api/client.js`, `src/api/errors.js`, `src/site.js` | [9.6](#96-komunikacja-z-api) |
| `src/assets/components/AppLayout.jsx` | [9.7](#97-srcassetscomponentsapplayoutjsx-nawigacja-i-stopka) |
| `src/assets/shared/fonts.js` | [9.8](#98-srcassetssharedfontsjs-czcionki-szablonów) |
| `src/lang/lang.js`, `translations.js`, `LangButton.jsx` | [9.9](#99-dwujęzyczność-srclang) |
| `src/index.css`, pliki CSS widoków | [9.10](#910-jak-zorganizowane-są-style) |
| `src/pages/templates/*/definition.js` | [10.2](#102-anatomia-definitionjs) |
| `src/pages/templates/registry.js` | [10.3](#103-srcpagestemplatesregistryjs-rejestr-szablonów) |
| `src/pages/templates/themeOptions.js` | [10.4](#104-srcpagestemplatesthemeoptionsjs-wspólne-ustawienia-wyglądu) |
| `src/pages/templates/themeOptions.css` | [10.5](#105-themeoptionscss-animacje-i-efekty-bez-javascriptu) |
| `src/pages/templates/seo.js`, `maps.js`, `assets.js` | [10.6](#106-seojs-mapsjs-assetsjs) |
| komponenty i style szablonów | [10.7](#107-pięć-szablonów) |
| `src/pages/editor/EditorPage.jsx` | [11.2](#112-editorpagejsx-przygotowanie-strony) |
| `src/pages/editor/contentState.js` | [11.3](#113-contentstatejs-operacje-na-treści) |
| `src/pages/editor/Editor.jsx` | [11.4](#114-editorjsx-główny-komponent) |
| `src/pages/editor/useAutosave.js` | [11.5](#115-useautosavejs-automatyczny-zapis) |
| `src/pages/editor/editorContext.js` | [11.6](#116-editorcontextjs-ensurepageid-dla-pól-zdjęć) |
| `src/pages/editor/PageEdit.jsx` | [11.7](#117-pageeditjsx-formularz-z-definicji) |
| `src/pages/editor/fields/*` | [11.8](#118-pola-formularza-fields) |
| `src/pages/editor/fields/ImageField.jsx` | [11.9](#119-imagefieldjsx-wgrywanie-zdjęć) |
| `src/pages/editor/PreviewFrame.jsx` | [11.10](#1110-previewframejsx-podgląd-w-ramce) |
| `src/pages/editor/PublishModal.jsx` | [11.11](#1111-publishmodaljsx-okno-publikacji) |
| `src/pages/editor/editor.css` | [11.12](#1112-editorcss-układ) |
| `src/pages/home/Home.jsx`, `home.css` | [12.1](#121-srcpageshomehomejsx-strona-główna-) |
| `src/pages/auth/AuthPage.jsx`, `auth.css` | [12.2](#122-srcpagesauthauthpagejsx-logowanie-i-rejestracja) |
| `src/pages/templateGallery/TemplateGallery.jsx`, `templateGallery.css` | [12.3](#123-templategalleryjsx-galeria-templates) |
| `src/pages/account/Account.jsx`, `account.css` | [12.4](#124-accountjsx-panel-konta-account) |
| `src/pages/account/PagesTab.jsx` | [12.5](#125-pagestabjsx-zakładka-moje-strony) |
| `src/pages/account/PlanTab.jsx` | [12.6](#126-plantabjsx-zakładka-plan-i-płatności) |
| `src/pages/account/SettingsTab.jsx` | [12.7](#127-settingstabjsx-zakładka-ustawienia) |
| `src/pages/account/format.js` | [12.8](#128-formatjs-formatowanie-dat-cen-i-nazw-planów) |
| `src/ssr/renderPage.jsx` | [13.1](#131-publikacja-strony-i-ssr) |

Kolejność przepisywania i checklista wszystkich plików są w rozdziale [20](#20-plan-przepisywania).
