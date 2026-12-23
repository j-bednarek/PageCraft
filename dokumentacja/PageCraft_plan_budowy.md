# PageCraft – plan przepisywania plik po pliku

**Wszystkie pliki aplikacji w kolejności pisania: każdy plik raz i w całości, z opisem po co powstaje, czego potrzebuje i co robi na potem.**

*Na podstawie gałęzi praca (22.12.2026). Uzupełnienie do PageCraft_wiki_praca, przechowywane tylko lokalnie.*

## Spis treści

- [0. Jak czytać ten plan](#0-jak-czytać-ten-plan)
  - [0.1 Kolejność](#01-kolejność)
  - [0.2 Jak pracujemy](#02-jak-pracujemy)
- [1. Projekt i konfiguracja](#1-projekt-i-konfiguracja)
  - [1.1 Repozytorium i backend](#11-repozytorium-i-backend)
  - [1.2 Frontend](#12-frontend)
- [2. Backend](#2-backend)
  - [2.1 Połączenia z usługami](#21-połączenia-z-usługami)
  - [2.2 Narzędzia](#22-narzędzia)
  - [2.3 Płatności i zadania okresowe](#23-płatności-i-zadania-okresowe)
  - [2.4 Middleware](#24-middleware)
  - [2.5 Trasy](#25-trasy)
  - [2.6 Złożenie backendu](#26-złożenie-backendu)
- [3. Podstawy frontendu i szablony](#3-podstawy-frontendu-i-szablony)
  - [3.1 Wspólne podstawy](#31-wspólne-podstawy)
  - [3.2 Szablony](#32-szablony)
- [4. Edytor, strony i złożenie aplikacji](#4-edytor-strony-i-złożenie-aplikacji)
  - [4.1 Edytor](#41-edytor)
  - [4.2 Strony publiczne i panel konta](#42-strony-publiczne-i-panel-konta)
  - [4.3 Złożenie aplikacji](#43-złożenie-aplikacji)
- [5. Wdrożenie](#5-wdrożenie)

# 0. Jak czytać ten plan

Ten plan prowadzi Cię przez przepisanie PageCraft od pustego folderu. Każdy plik piszesz raz, od początku do końca, i nie wracasz do niego później. Dlatego kolejność wynika z zależności: plik powstaje dopiero wtedy, gdy istnieje wszystko, czego używa.

Przy każdym pliku znajdziesz:

- krótkie wyjaśnienie, po co ten plik jest w aplikacji,
- czego potrzebuje (pliki, które musisz mieć wcześniej),
- gdzie jest używany i do czego (pliki, które z niego korzystają, z numerami),
- co w nim piszesz,
- co robisz w nim od razu, choć przyda się dopiero później („na potem”),
- numer podrozdziału w `PageCraft_wiki_praca.pdf`, gdzie jest kod i szczegóły.

Pliki mają numery od 1 do 102. Kiedy będziesz mi tłumaczył plik, podaj numer, np. „plik 34, `routes/pages.js`”.

## 0.1 Kolejność

Pliki, które łączą inne, muszą powstać na końcu swojej części: `app.js` podłącza wszystkie trasy, a `App.jsx` wszystkie widoki. Stąd cztery bloki:

1. Projekt i konfiguracja (1–12): repozytorium, zależności, baza, Vite. Na końcu masz bazę z tabelami i danymi startowymi.
2. Backend (13–40): narzędzia, middleware, trasy, na końcu `app.js` i `index.js`. Po pliku 40 backend działa i sprawdzasz go żądaniami z pliku `.http`, jeszcze bez frontendu.
3. Podstawy frontendu i szablony (41–65): na końcu budujesz paczkę SSR i publikacja w backendzie zaczyna działać.
4. Edytor, strony i złożenie (66–97): ostatnie dwa pliki, `App.jsx` i `main.jsx`, składają aplikację i dopiero wtedy widzisz ją w przeglądarce.

Na koniec wdrożenie (98–102).

Frontendu nie zobaczysz w przeglądarce przed plikiem 97. Wcześniej `npm run dev` może pokazywać błędy brakujących importów i tak ma być. Backend sprawdzasz od pliku 40, a szablony od pliku 65 (publikacja przez `.http`).

## 0.2 Jak pracujemy

1. Czytasz opis tutaj i w wiki, otwierasz oryginał w starym folderze, czytasz, zamykasz.
2. Piszesz plik w nowym projekcie po swojemu, tak żeby działał tak samo.
3. Tłumaczysz mi go swoimi słowami: co robi, po co, gdzie jest używany. Sprawdzam i poprawiam.
4. Commit, np. „plik 30: logowanie i rejestracja”.

# 1. Projekt i konfiguracja

Tu jeszcze nic nie widać w przeglądarce. Powstaje repozytorium, wszystkie zależności, baza z danymi i ustawienia frontendu. Zamiast podwójnego `frontend/frontend` możesz mieć jeden folder `frontend`:

```text
pagecraft/
├── backend/
├── frontend/
├── nginx/              (plik 101)
├── Dockerfile          (plik 99)
└── docker-compose.yml  (plik 100)
```

## 1.1 Repozytorium i backend

### 1. `.gitignore`

Mówi gitowi, czego nie zapisywać: sekretów, bibliotek i plików generowanych. Plik `.env`, który raz trafi do historii, zostaje tam na zawsze, więc ten plik robisz jako pierwszy.

Używa go: git przy każdym commicie.

Co piszesz:

- `node_modules/`, `dist/`, logi i pliki edytorów,
- `.env` i `.env.*`, z wyjątkami `!.env.example` i dwóch plików frontendu bez sekretów (`.env.development`, `.env.production`),
- `backend/ssr` (paczka z pliku 65 jest generowana),
- `certs/` i `certbot/` (certyfikaty HTTPS na serwerze, plik 100).

Wiki: 4.6.

### 2. `backend/package.json`

Lista bibliotek i skryptów backendu.

Używa go: `npm install` i `npm run ...` u Ciebie oraz `npm ci` w Dockerfile (99).

Co piszesz: `npm init -y`, a potem instalujesz od razu wszystko, czego backend będzie używał:

- serwer: `express`, `dotenv`,
- baza: `pg`, `@prisma/client`, `@prisma/adapter-pg`, a jako deweloperską `prisma`,
- logowanie: `express-session`, `connect-pg-simple`, `bcrypt`, `express-rate-limit`,
- zdjęcia: `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`,
- płatności: `stripe`,
- deweloperska: `nodemon`.

Skrypty: `start`, `dev`, `db:push` i `db:generate` (polecenia Prismy z `--config prisma7.config.ts`).

Wiki: 4.3.

### 3. `backend/.env.example` i `backend/.env`

Sekrety i ustawienia zależne od komputera trzymane poza kodem. `.env.example` bez wartości idzie do gita jako instrukcja, `.env` z wartościami nigdy.

Używają go: `index.js` (39) wczytuje go przez `dotenv` na samym starcie, a potem zmienne czytają `db.js` (13), `session.js` (26), `storage.js` (20), `stripe.js` (14), `webhook.js` (36) i `routes/billing.js` (35). Prisma (4) bierze z niego `DATABASE_URL`, a na serwerze przekazuje go `docker-compose.yml` (100).

Co piszesz: `DATABASE_URL`, `SESSION_SECRET`, `PORT`, pięć zmiennych R2 (`R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL`), `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `APP_URL`.

Na potem: od razu cała lista. Wartości R2 i Stripe możesz wpisać później, serwer i tak wystartuje.

Wiki: 4.1.

### 4. `backend/prisma7.config.ts`

Mówi Prismie, gdzie jest schemat i skąd wziąć adres bazy.

Używają go: polecenia `npm run db:push` i `db:generate` u Ciebie oraz `prisma generate` w Dockerfile (99).

Wiki: 5.2.

### 5. `backend/prisma/schema.prisma`

Opis wszystkich tabel. Z niego Prisma tworzy tabele w bazie i generuje klienta z metodami typu `prisma.pages.findMany`.

Używa go: `prisma generate`, który tworzy klienta `@prisma/client`. Tego klienta tworzy `db.js` (13), a korzysta z niego prawie cały backend.

Co piszesz: generator klienta z indeksami częściowymi, źródło danych PostgreSQL i sześć modeli:

- `users`: dane konta, skrót hasła, `stripe_customer_id`,
- `plans`: nazwa, cena w groszach, limit opublikowanych stron, `stripe_price_id`,
- `subscriptions`: kopia stanu subskrypcji ze Stripe, z kolumnami `scheduled_*` na zaplanowane obniżenie planu,
- `templates`: nazwa, kategoria, `component_key`, adres zdjęcia, czy aktywny,
- `pages`: właściciel, szablon, tytuł, `slug` (unikalny, gdy nie jest pusty), `status`, `content` (szkic), `published_content` i `published_html` (to, co widzi świat), daty, `pending_deletion_at`,
- `session`: tabela sesji dla `connect-pg-simple`.

Na potem: to Twój projekt bazy, więc piszesz go w całości teraz, choć część kolumn przyda się dopiero przy publikacji (34), płatnościach (22) i okresie karencji (19).

Sprawdź: `npm run db:push` tworzy tabele, `npm run db:generate` generuje klienta.

Wiki: 5.1–5.5, 5.7.

### 6. `backend/prisma/seed.sql`

Dane, bez których aplikacja nie ma sensu: trzy plany i pięć szablonów.

Używają go: uruchamiasz go ręcznie (`psql`), a dane czytają `routes/plans.js` (28), `routes/templates.js` (29), tworzenie strony w `routes/pages.js` (34) i `billing.js` (22), który po `stripe_price_id` rozpoznaje plan w subskrypcji.

Co piszesz: plany (free 0 zł i 0 stron, basic 900 groszy i 1 strona, pro 2900 groszy i 3 strony) z `ON CONFLICT DO NOTHING`, żeby ponowne uruchomienie nie skasowało wpisanych ręcznie `stripe_price_id`. Szablony z `ON CONFLICT DO UPDATE`, żeby ponowne uruchomienie aktualizowało nazwy i zdjęcia.

Wiki: 5.6.

## 1.2 Frontend

### 7. `frontend/package.json`

Lista bibliotek i skryptów frontendu.

Używa go: `npm install` i `npm run ...` u Ciebie oraz Dockerfile (99), który robi `npm run build` i `npm run build:ssr`.

Co piszesz: `npm create vite@latest frontend -- --template react`, usuwasz przykładowe pliki (logo, `App.css`, zawartość `App.jsx` i `index.css`), instalujesz `react-router-dom`, `axios`, `lucide-react` i dopisujesz skrypt `build:ssr` (`vite build --ssr`).

Na potem: `build:ssr` uruchomisz po raz pierwszy po pliku 65.

Wiki: 4.3.

### 8. `frontend/vite.config.js`

Ustawienia serwera deweloperskiego i budowania.

Używają go: `npm run dev`, `npm run build` i `npm run build:ssr`.

Co piszesz: konfigurację jako funkcję z parametrem `isSsrBuild`. Wtyczka React, proxy `/api` do `localhost:3000`, `ssr.noExternal: true`, a przy budowaniu SSR: wejście `src/ssr/renderPage.jsx`, wynik `../backend/ssr/renderPage.cjs` (o jeden poziom krócej niż w starym projekcie), format CommonJS, bez katalogu `public`.

Na potem: proxy sprawia, że przeglądarka widzi frontend i API pod jednym adresem, a to potrzebne dla ciasteczka sesji (26). Część SSR to podstawa publikacji: backend nie zna szablonów, więc Vite kompiluje je do paczki, którą wczyta `render.js` (21).

Wiki: 9.1.

### 9. `frontend/eslint.config.js`

Reguły sprawdzania kodu. Generator Vite tworzy go sam, wystarczy przejrzeć, co sprawdza (hooki React, `react-refresh`).

Używa go: `npm run lint`.

Wiki: 9.1.

### 10. `frontend/index.html`

Jedyny plik HTML aplikacji. React wstawia całą aplikację do `<div id="root">`.

Używa go: Vite jako punkt wejścia. Skrypt w nim wskazuje `main.jsx` (97), a czcionki z niego biorą style z plików 41 i 84.

Co piszesz: `lang="pl"`, `charset`, `viewport`, opis, ikonę, `preconnect` i link do Google Fonts (Inter, Outfit i DM Mono dla części publicznej, Onest dla edytora), tytuł, `#root`, skrypt `/src/main.jsx`.

Wiki: 9.2.

### 11. `frontend/.env.development` i `.env.production`

Adres, pod którym działają opublikowane strony. Lokalnie serwuje je Express na porcie 3000, bo proxy Vite przekazuje tylko `/api`. Na produkcji to ta sama domena co aplikacja.

Używa go: `site.js` (47) przez `import.meta.env`.

Co piszesz: `VITE_SITE_URL=http://localhost:3000` oraz pustą wartość w pliku produkcyjnym.

Wiki: 4.2.

### 12. `frontend/public/`

Pliki kopiowane bez zmian. Przenosisz je ze starego projektu, to obrazki, nie kod.

Używają go:

- `logo.svg`: nawigacja i stopka w `AppLayout.jsx` (50) oraz karta logowania w `AuthPage.jsx` (88),
- `favicon.svg`: `index.html` (10),
- `thumbnails/*.webp`: ich adresy są w `seed.sql` (6), a pokazują je galeria (90), strona główna (86) i lista stron (92),
- `home/*.webp`: zrzuty na stronie głównej (86).

Commit: „Konfiguracja projektu i baza danych”.

# 2. Backend

Najpierw połączenia z usługami, potem narzędzia (zaczynając od tych, które nie zależą od niczego), logika płatności i zadania okresowe, middleware, trasy, a na końcu `app.js`, który łączy wszystko, i `index.js`, który uruchamia serwer.

```text
db.js, stripe.js
  -> utils: ids, slugs, users, plans -> limits
  -> storage.js, render.js
  -> billing.js -> jobs.js
  -> middleware
  -> routes
  -> app.js -> index.js
```

## 2.1 Połączenia z usługami

### 13. `backend/src/db.js`

Jedno połączenie z bazą dla całej aplikacji. Gdyby każdy plik tworzył własne, baza szybko miałaby za dużo połączeń.

Potrzebuje: wygenerowanego klienta Prismy (5).

Używają go:

- `prisma`: `utils/users.js` (17), `utils/plans.js` (18), `utils/limits.js` (19), `billing.js` (22), `jobs.js` (23) i wszystkie trasy oprócz webhooka (28–35, 37),
- `pool`: `session.js` (26), bo magazyn sesji pisze do bazy przez `pg`, oraz `users.js` (17), który usuwa sesje użytkownika surowym SQL.

Co piszesz: pula `pg` z `DATABASE_URL`, klient Prisma z adapterem `PrismaPg` na tej puli, eksport obu.

Wiki: 6.3.

### 14. `backend/src/stripe.js`

Jeden klient API Stripe z kluczem z `.env`.

Używają go: `billing.js` (22) do klientów, subskrypcji i harmonogramów, `routes/billing.js` (35) do Checkout, panelu klienta i zmiany planu, `webhook.js` (36) do sprawdzenia podpisu powiadomienia.

Wiki: 8.2.

## 2.2 Narzędzia

### 15. `backend/src/utils/ids.js`

Identyfikator z adresu, np. `/api/pages/12`, przychodzi jako tekst i może być czymkolwiek. `parseId` zamienia go na liczbę albo `null`, a wtedy trasa odpowiada 404.

Używają go: `routes/pages.js` (34) dla `:id`, `routes/slugs.js` (32) dla `pageId`, `routes/uploads.js` (33) dla `pageId`.

Co piszesz: `parseId`, które przepuszcza tylko liczby całkowite od 1 do maksimum typu `Int` w bazie.

Wiki: 6.8.

### 16. `backend/src/utils/slugs.js`

Zasady adresów opublikowanych stron. Strony są w katalogu głównym domeny (`pg-craft.com/nazwa`), więc adres nie może zająć adresu aplikacji.

Używają go:

- `routes/slugs.js` (32): `normalizeSlug` i `slugError` przy sprawdzaniu adresu w oknie publikacji,
- `routes/pages.js` (34): te same funkcje przy samej publikacji, bo frontend można ominąć,
- `routes/site.js` (37): `SLUG_REGEX`, żeby odrzucić zły adres bez pytania bazy.

Co piszesz: wyrażenie regularne (3–40 znaków: małe litery, cyfry i myślniki, bez myślnika na początku i końcu), zbiór adresów zarezerwowanych, `normalizeSlug`, `slugError`.

Na potem: zarezerwowane muszą być wszystkie trasy z `App.jsx` (96) i `nginx/default.conf` (101), m.in. `api`, `account`, `editor`, `templates`, `login`, `register`.

Wiki: 6.10.

### 17. `backend/src/utils/users.js`

Wszystko o użytkownikach i hasłach w jednym miejscu, żeby logowanie i ustawienia sprawdzały dane tak samo.

Potrzebuje: `db.js` (13), `bcrypt`.

Używają go:

- `routes/auth.js` (30): stałe do walidacji, `DUMMY_HASH`, `normalizeEmail`, `startSession`, `publicUser`,
- `routes/account.js` (31): walidacja e-maila, `startSession` po zmianie hasła, `destroyUserSessions`, `accountUser`, `validateNewPassword`, `verifyCurrentPassword`.

Co piszesz:

- stałe: wzór e-maila, minimum 8 znaków hasła, maksimum 72 bajty (bcrypt resztę obcina), 12 rund bcrypt, `DUMMY_HASH`,
- `normalizeEmail`,
- `startSession(req, userId, rememberMe)` w `Promise`: `regenerate`, zapis `userId`, ciasteczko sesyjne bez „zapamiętaj mnie”, `save`,
- `destroyUserSessions(userId, keepSid)`: surowym SQL usuwa sesje użytkownika z tabeli `session` poza wskazaną,
- `publicUser` (dla nawigacji) i `accountUser` (dla panelu, też nazwisko i data założenia),
- `validateNewPassword` i `verifyCurrentPassword`.

Wiki: 6.9.

### 18. `backend/src/utils/plans.js`

Odpowiada na pytanie „jaki plan ma użytkownik i ile stron może opublikować”.

Potrzebuje: `db.js` (13).

Używają go:

- `routes/plans.js` (28): `publicPlan`,
- `routes/account.js` (31): `getCurrentPlan`, `publicPlan` i `DRAFT_LIMIT` do danych panelu,
- `routes/pages.js` (34): `DRAFT_LIMIT` przy tworzeniu szkicu i `getCurrentPlan` przy publikacji,
- `routes/billing.js` (35): `getCurrentPlan`, żeby nie sprzedać drugiej subskrypcji, i `ACTIVE_STATUSES`,
- `utils/limits.js` (19): `DRAFT_LIMIT` i `getCurrentPlan`,
- `billing.js` (22) i `jobs.js` (23): `ACTIVE_STATUSES`.

Co piszesz: `DRAFT_LIMIT = 5`, `ACTIVE_STATUSES` (`active`, `trialing`, `past_due`), zapasowy plan darmowy, `publicPlan` (bez `stripe_price_id`) i `getCurrentPlan(userId, db = prisma)`. Ta ostatnia szuka najnowszej aktywnej subskrypcji z planem i zwraca plan, limit i opis subskrypcji (status, koniec okresu, data anulowania, zaplanowana zmiana). Bez subskrypcji zwraca plan `free` z limitem 0.

Na potem: parametr `db` pozwala wywołać funkcję w transakcji, czego potrzebuje publikacja (34) i `limits.js` (19). Opis zaplanowanej zmiany pokaże zakładka Plan (93).

Wiki: 6.11.

### 19. `backend/src/utils/limits.js`

Twój mechanizm okresu karencji: po zmianie planu doprowadza strony użytkownika do zgodności z nowym limitem.

Potrzebuje: `db.js` (13), `plans.js` (18).

Używają go: `billing.js` (22) na końcu każdej synchronizacji ze Stripe, bo plan mógł się zmienić, oraz `DELETE /pages/:id` w `routes/pages.js` (34), bo usunięcie szkicu może zrobić miejsce szkicowi oznaczonemu do usunięcia.

Co piszesz: `enforcePlanLimits(userId)` w transakcji `Serializable`:

1. opublikowane strony od najwcześniej opublikowanej, te ponad limit wracają do szkiców (czyścisz status, HTML, kopię treści i datę, `Prisma.DbNull` dla JSON),
2. szkice od ostatnio edytowanego: pierwszym pięciu zdejmujesz datę usunięcia, dalszym bez daty ustawiasz datę za 14 dni,
3. daty zapisujesz przez `$executeRaw`, żeby nie zmienić `updated_at`,
4. funkcja zwraca, co zmieniła.

Wiki: 6.12, 13.3.

### 20. `backend/src/storage.js`

Cała komunikacja z Cloudflare R2. Trasy nie muszą nic wiedzieć o S3.

Używają go:

- `routes/uploads.js` (33): `ALLOWED_TYPES`, `pagePrefix`, `createUploadUrl` przy wgrywaniu zdjęcia,
- `routes/pages.js` (34): `removePrefix` i `pagePrefix` przy usuwaniu strony,
- `routes/account.js` (31): `removePrefix` i `userPrefix` przy usuwaniu konta,
- `jobs.js` (23): `removePrefix` i `pagePrefix` przy usuwaniu przeterminowanych szkiców.

Co piszesz: klient S3 ustawiony na R2, dozwolone typy z rozszerzeniami, `userPrefix` i `pagePrefix` (katalogi `users/{u}/` i `users/{u}/pages/{p}/`), `createUploadUrl` (losowa nazwa, podpisany adres `PUT` na 5 minut z typem pliku w podpisie, zwraca `{ uploadUrl, publicUrl }`), `removePrefix` (pobiera listę plików porcjami i usuwa je).

Wiki: 7.8.

### 21. `backend/src/render.js`

Jedyne miejsce w backendzie, które zna ścieżkę do paczki SSR.

Używa go: publikacja w `routes/pages.js` (34).

Co piszesz: `renderPublishedPage({ templateKey, content, title })`, która robi `require` pliku `ssr/renderPage.cjs` w środku funkcji i wywołuje `renderPage`.

Na potem: paczka powstanie dopiero w pliku 65. Ponieważ `require` jest w środku funkcji, serwer startuje bez niej, a błąd pojawi się tylko przy próbie publikacji.

Wiki: 7.10.

## 2.3 Płatności i zadania okresowe

### 22. `backend/src/billing.js`

Logika subskrypcji. Prawdziwy stan jest w Stripe, a tabela `subscriptions` to kopia, którą odświeża jedna funkcja, `syncCustomer`.

Potrzebuje: `db.js` (13), `stripe.js` (14), `plans.js` (18), `limits.js` (19).

Używają go:

- `routes/billing.js` (35): `getOrCreateCustomer` przed zakupem, `syncCustomer` po każdej operacji, `scheduleChange` i `releaseSchedule` przy zmianie planu,
- `webhook.js` (36): `syncCustomer` po powiadomieniu od Stripe,
- `jobs.js` (23): `syncCustomer` dla subskrypcji, którym zgubił się webhook,
- `routes/account.js` (31): `cancelSubscriptions` przy usuwaniu konta.

Co piszesz:

- pomocnicze: `toDate`, `priceId`, `readItems` (która pozycja subskrypcji to nasz plan), `scheduleId`,
- `getOrCreateCustomer(user)` z kluczem idempotencji zawierającym datę założenia konta,
- `readScheduled` (zaplanowany plan i data z harmonogramu),
- `syncCustomer(customerId)`: nasze plany i wszystkie subskrypcje klienta, `upsert` kopii każdej, na końcu `enforcePlanLimits`. Funkcja ma dawać ten sam wynik przy wielokrotnym wywołaniu,
- `scheduleChange(sub, items)` (dwie fazy: bieżąca bez zmian, następna z nowym planem) i `releaseSchedule(sub)`,
- `cancelSubscriptions(userId)`, która ignoruje subskrypcje, których już nie ma w Stripe.

Wiki: 8.2.

### 23. `backend/src/jobs.js`

Prace, które dzieją się bez udziału użytkownika.

Potrzebuje: `db.js` (13), `storage.js` (20), `plans.js` (18), `billing.js` (22).

Używa go: `index.js` (39), który wywołuje `startJobs` po starcie serwera.

Co piszesz: `resyncStaleSubscriptions` (synchronizuje aktywne subskrypcje, których okres skończył się ponad godzinę temu, czyli takie, dla których nie dotarł webhook), `deleteExpiredPages` (usuwa szkice z minioną datą usunięcia, sprawdzając datę jeszcze raz w `deleteMany`, i ich pliki z R2), `runJobs` z obsługą błędów, `startJobs` (raz od razu i potem co godzinę).

Wiki: 8.5.

## 2.4 Middleware

### 24. `backend/src/middleware/errors.js`

Jednolite odpowiedzi błędów w API.

Używa go: `app.js` (38): `notFound` po routerach `/api`, `errorHandler` na samym końcu.

Co piszesz: `notFound` (404 w JSON) i `errorHandler` (413 dla za dużego body, 400 dla zepsutego JSON, w pozostałych przypadkach wpis w logach i ogólne 500).

Wiki: 6.6.

### 25. `backend/src/middleware/requireAuth.js`

Wpuszcza dalej tylko zalogowanych.

Używają go: routery z prywatnymi danymi: `account.js` (31), `slugs.js` (32), `uploads.js` (33), `pages.js` (34), `billing.js` (35), każdy przez `router.use(requireAuth)`.

Co piszesz: brak `userId` w sesji daje 401, w przeciwnym razie `next()`.

Wiki: 6.5.

### 26. `backend/src/middleware/session.js`

Przy każdym żądaniu wczytuje sesję z ciasteczka do `req.session`.

Potrzebuje: `db.js` (13), z którego bierze pulę.

Używa go: `app.js` (38), przed wszystkimi routerami `/api`. Z `req.session` korzystają potem `requireAuth` (25), `limiters.js` (27), `users.js` (17) i trasy.

Co piszesz: `express-session` z magazynem `connect-pg-simple` (tabela `session`), sekret z `.env`, `resave: false`, `saveUninitialized: false`, ciasteczko `httpOnly`, `sameSite: 'lax'`, `secure` na produkcji, ważne 30 dni.

Wiki: 6.4.

### 27. `backend/src/middleware/limiters.js`

Limity liczby żądań: zgadywanie haseł, boty zakładające konta, zapychanie R2.

Używają go: `routes/auth.js` (30) przy logowaniu i rejestracji, `routes/uploads.js` (33) przy wydawaniu adresów do wgrania zdjęć.

Co piszesz: `loginLimiter` (20 nieudanych prób na 15 minut, udane się nie liczą), `registerLimiter` (5 na godzinę), `uploadLimiter` (100 na godzinę, liczone na użytkownika z sesji).

Wiki: 6.7.

## 2.5 Trasy

Każdy router to plik z `express.Router()`, który `app.js` (38) podłącza pod swój adres. Wspólny schemat: walidacja danych, zapytanie z warunkiem `user_id` zalogowanego, `try/catch` i ogólne 500 przy nieznanym błędzie (wiki 7.1).

### 28. `backend/src/routes/plans.js`

Publiczna lista planów.

Potrzebuje: `db.js` (13), `plans.js` (18).

Używają go: `app.js` (38) pod `/api/plans`, a z frontendu strona główna (86) do cennika i zakładka Plan (93) do kart planów.

Co piszesz: `GET /` z planami posortowanymi po cenie, przepuszczonymi przez `publicPlan`.

Wiki: 7.6.

### 29. `backend/src/routes/templates.js`

Publiczna lista szablonów.

Używają go: `app.js` (38) pod `/api/templates`, a z frontendu strona główna (86) i galeria (90).

Co piszesz: `GET /` z aktywnymi szablonami i polami `id`, `name`, `category`, `component_key`, `thumbnail_url`.

Wiki: 7.6.

### 30. `backend/src/routes/auth.js`

Rejestracja, logowanie, „kim jestem” i wylogowanie.

Potrzebuje: `db.js` (13), `users.js` (17), `limiters.js` (27).

Używają go: `app.js` (38) pod `/api/auth`, a z frontendu `AuthContext.jsx` (48) przez `/me` i `/logout` oraz `AuthPage.jsx` (88) przez `/login` i `/register`.

Co piszesz:

- `POST /register`: walidacja, 409 dla zajętego e-maila, skrót bcrypt, `startSession`, odpowiedź 201, obsługa `P2002`,
- `POST /login`: porównanie z `DUMMY_HASH`, gdy użytkownika nie ma, jeden komunikat dla obu błędów, `rememberMe`,
- `GET /me`: zalogowany użytkownik albo 401,
- `POST /logout`: zniszczenie sesji i wyczyszczenie ciasteczka.

Wiki: 7.2.

### 31. `backend/src/routes/account.js`

Dane panelu konta i ustawienia.

Potrzebuje: `requireAuth` (25), `users.js` (17), `plans.js` (18), `billing.js` (22), `storage.js` (20).

Używają go: `app.js` (38) pod `/api/account`, a z frontendu `Account.jsx` (95) przez `GET /` i `SettingsTab.jsx` (94) przez pozostałe trasy.

Co piszesz:

- `GET /`: użytkownik, `getCurrentPlan`, liczniki stron z limitami,
- `PATCH /profile`, `PATCH /email` (hasło, 409 dla zajętego adresu),
- `PATCH /password`: hasło, nowe inne niż stare, wylogowanie innych urządzeń, nowa sesja z zachowaniem „zapamiętaj mnie”,
- `DELETE /`: hasło, najpierw anulowanie subskrypcji w Stripe (502 przy błędzie, nic nie jest usuwane), potem transakcja usuwająca strony, subskrypcje i użytkownika, pliki z R2 i sesje.

Wiki: 7.3.

### 32. `backend/src/routes/slugs.js`

Sprawdza, czy adres jest wolny, kiedy użytkownik go wpisuje.

Potrzebuje: `requireAuth` (25), `ids.js` (15), `slugs.js` (16).

Używają go: `app.js` (38) pod `/api/slugs`, a z frontendu okno publikacji (81).

Co piszesz: `GET /check?slug=&pageId=`: format, rezerwacja i czy adres zajmuje inna strona (własna się nie liczy). Odpowiedź `{ available, message }`.

Wiki: 7.5.

### 33. `backend/src/routes/uploads.js`

Wydaje podpisane adresy do wgrania zdjęcia prosto do R2.

Potrzebuje: `requireAuth` (25), `limiters.js` (27), `ids.js` (15), `storage.js` (20).

Używają go: `app.js` (38) pod `/api/uploads`, a z frontendu `ImageField.jsx` (76).

Co piszesz: `POST /presign` z `{ pageId, contentType }`: typ pliku, `parseId`, czy strona należy do zalogowanego, wynik `createUploadUrl` dla katalogu strony.

Wiki: 7.7.

### 34. `backend/src/routes/pages.js`

Wszystkie operacje na stronach użytkownika. Największy plik backendu.

Potrzebuje: `requireAuth` (25), `ids.js` (15), `plans.js` (18), `limits.js` (19), `slugs.js` (16), `storage.js` (20), `render.js` (21).

Używają go: `app.js` (38) pod `/api/pages`, a z frontendu:

- `PagesTab.jsx` (92): lista stron i usuwanie,
- `Editor.jsx` (82): utworzenie strony przy pierwszej zmianie,
- `useAutosave.js` (67): zapis zmian,
- `EditorPage.jsx` (83): odczyt strony do edycji,
- `PublishModal.jsx` (81): publikacja i wyłączenie publikacji.

Co piszesz:

- walidacja tytułu (do 100 znaków) i treści (obiekt, do 100 KB) oraz stałe z listą zwracanych pól,
- `GET /my-projects`, `POST /` (szablon z bazy, limit 5 szkiców, odpowiedź 201), `GET /:id` (razem z `component_key`), `PATCH /:id` (`P2025` daje 404), `DELETE /:id` (pliki z R2 i `enforcePlanLimits`),
- `POST /:id/publish`: sprawdzenie adresu, transakcja `Serializable`, limit planu przy pierwszej publikacji (403 z `PLAN_LIMIT`), `renderPublishedPage`, zapis adresu, statusu, kopii treści, HTML i daty. `P2002` i `P2034` dają 409,
- `POST /:id/unpublish`: limit szkiców i czyszczenie publikacji.

Na potem: publikacja zadziała, gdy zbudujesz paczkę SSR (65).

Wiki: 7.4.

### 35. `backend/src/routes/billing.js`

Operacje płatności wywoływane z panelu.

Potrzebuje: `requireAuth` (25), `stripe.js` (14), `billing.js` (22), `plans.js` (18).

Używają go: `app.js` (38) pod `/api/billing`, a z frontendu zakładka Plan (93).

Co piszesz: `findPaidPlan`, `POST /checkout` (sesja Checkout, adresy powrotu z `APP_URL`), `PUT /subscription` (obniżenie przez `scheduleChange`, podwyższenie od razu z `always_invoice` i odpowiedzią 402 przy 3-D Secure), `DELETE /scheduled-change`, `POST /portal`, `POST /sync`.

Wiki: 8.3.

### 36. `backend/src/routes/webhook.js`

Odbiera powiadomienia od Stripe o zmianach subskrypcji.

Potrzebuje: `stripe.js` (14), `billing.js` (22).

Używa go: `app.js` (38), który podłącza funkcję `stripeWebhook` pod `POST /api/billing/webhook`. Wysyła tam Stripe, a lokalnie Stripe CLI.

Co piszesz: zbiór obsługiwanych zdarzeń i funkcję (nie router) `stripeWebhook`: weryfikacja podpisu z surowej treści (400 przy złym podpisie), `syncCustomer` dla zdarzeń z listy (500 przy błędzie, wtedy Stripe ponowi), 200.

Wiki: 8.4.

### 37. `backend/src/routes/site.js`

Serwuje opublikowane strony odwiedzającym.

Potrzebuje: `db.js` (13), `slugs.js` (16).

Używają go: `app.js` (38) po wszystkich trasach `/api`. Na produkcji trafiają tu adresy, których nginx (101) nie znalazł jako plików.

Co piszesz: stronę 404 w HTML, nagłówek CSP bez skryptów i `GET /:slug`: sprawdzenie formatu, opublikowana strona, `published_html` z nagłówkami bezpieczeństwa i krótkim cache. Każdy inny adres dostaje 404.

Wiki: 7.9.

## 2.6 Złożenie backendu

### 38. `backend/src/app.js`

Składa aplikację Express. Widać tu drogę każdego żądania, a kolejność ma znaczenie.

Potrzebuje: `session.js` (26), `errors.js` (24), wszystkich tras (28–37).

Używa go: `index.js` (39).

Co piszesz, w tej kolejności:

1. `trust proxy` tylko na produkcji (za nginx Express musi czytać prawdziwy adres klienta i protokół),
2. `POST /api/billing/webhook` z `express.raw`, przed `express.json`, bo podpis Stripe liczy się z surowych bajtów,
3. `express.json` z limitem 200 KB,
4. sesja,
5. routery `/api/...`,
6. `app.use('/api', notFound)`,
7. `siteRoutes`,
8. `errorHandler`.

Wiki: 6.2.

### 39. `backend/index.js`

Uruchamia serwer.

Potrzebuje: `app.js` (38), `jobs.js` (23).

Używają go: `npm start` i `npm run dev` oraz polecenie startowe w Dockerfile (99).

Co piszesz: `dotenv` w pierwszej linii, import `app`, `listen` na porcie z `.env` albo 3000, po starcie `startJobs()`.

Wiki: 6.1.

### 40. Własny plik testowy `backend/test.http`

Sprawdzasz cały backend bez frontendu, rozszerzeniem REST Client w VS Code albo w Postmanie.

Co piszesz: plany, szablony, rejestracja, `me`, wylogowanie i logowanie, nowa strona, odczyt, zapis, lista, sprawdzenie adresu, usunięcie, konto, zmiana profilu. Publikację dopiszesz po pliku 65.

Sprawdź: odpowiedzi zgadzają się ze spisem endpointów w wiki (8.6). Spróbuj też błędów: złe hasło, cudza strona, szósty szkic.

Commit: „Backend”. Od teraz backend działa.

# 3. Podstawy frontendu i szablony

Najpierw rzeczy, z których korzysta cały frontend: style, tłumaczenia, połączenie z API, logowanie i nawigacja. Potem szablony stron i paczka SSR. Na końcu bloku publikacja w backendzie zaczyna działać, choć interfejsu jeszcze nie widać.

## 3.1 Wspólne podstawy

### 41. `frontend/src/index.css`

Wygląd całej części publicznej. Każdy widok korzysta z tych klas, więc piszesz je raz tutaj.

Używają go: `main.jsx` (97) importuje plik, a klasy wykorzystują `AppLayout.jsx` (50), strona główna (86), logowanie (88), galeria (90) i panel konta (92–95). Edytor ma własne style (84).

Co piszesz:

- `:root`: czcionki, kolory akcentów zapisane jako trzy liczby (żeby używać ich z dowolną przezroczystością), tło, powierzchnie, kolory tekstu, promienie zaokrągleń, gradient hero,
- reset (`box-sizing`, marginesy, obrazki, przyciski),
- tekst gradientowy `gradient1–3`,
- przyciski `.btn`, `.btn-outline`, `.btn-danger`, `.btn-small`, `.link-button`,
- układ: `.layout`, `.main`, `.navbar`, `.logo`, `.navbar-links`, `.lang-button`, `.footer`, `.bottom`, `.page`, `.page-head`, `.label`, `.lead`, `.muted`,
- elementy: `.card`, `.badge`, `.message`, `.form`, `.form-row`, `.checkbox`, `.plans`, `.plan`, `.categories`, `.tag`,
- `@media` dla telefonu.

Na potem: `.form` i `.message` są dla logowania (88) i ustawień (94), `.plans` dla zakładki Plan (93), `.categories` i `.tag` dla strony głównej (86) i galerii (90).

Wiki: 9.10.

### 42. `frontend/src/lang/translations.js`

Wszystkie teksty interfejsu po polsku i po angielsku.

Używa go: `lang.js` (43).

Co piszesz: obiekt `{ pl, en }` z grupami `nav`, `home`, `footer`, `plans`, `pricing`, `auth`, `errors`, `gallery`, `account`, `editor`. Te same klucze w obu językach, miejsca na wartości jako `{nazwa}`.

To dane, nie logika. Możesz skopiować plik i przejrzeć teksty, poprawiając je po swojemu.

Wiki: 9.9.

### 43. `frontend/src/lang/lang.js`

Logika języka dla całej aplikacji.

Potrzebuje: `translations.js` (42).

Używają go:

- `useLang()`: prawie każdy komponent z tekstami, czyli `AppLayout` (50), `LangButton` (44), pola edytora (68–77), `PublishModal` (81), `Editor` (82), `EditorPage` (83), strona główna (86), `AuthPage` (88), galeria (90) i panel (92–95),
- samo `t`: `api/errors.js` (46), bo to zwykła funkcja, nie komponent,
- `getLang` i `t`: `format.js` (52) do formatu dat i nazw planów.

Co piszesz: zmienna `lang` odczytana z `localStorage` (domyślnie `pl`) i od razu ustawiona w `<html lang>`, `getLang`, `t(key, values)` (schodzi po kropkach, tablice zwraca bez zmian, brakujący klucz zwraca jako tekst klucza, podmienia `{nazwa}`), `setLang` (zapis, `<html lang>`, powiadomienie słuchaczy), `subscribe`, `useLang` (`useSyncExternalStore`).

Szablony stron (53–63) nie mogą importować tego modułu. Działają też na serwerze w paczce SSR, a tam nie ma `localStorage`.

Wiki: 9.9.

### 44. `frontend/src/lang/LangButton.jsx`

Przycisk przełączania języka.

Potrzebuje: `lang.js` (43).

Używają go: nawigacja w `AppLayout.jsx` (50) i pasek edytora w `Editor.jsx` (82), gdzie dostaje klasę `ed-lang`.

Co piszesz: przycisk z językiem, na który się przełączy, `setLang` po kliknięciu i parametr `className`, żeby edytor mógł nadać mu inny wygląd.

Wiki: 9.9.

### 45. `frontend/src/api/client.js`

Jeden skonfigurowany axios, żeby żaden komponent nie powtarzał adresu i ustawień.

Używają go wszystkie miejsca, które rozmawiają z backendem: `AuthContext` (48), `useAutosave` (67), `ImageField` (76), `PublishModal` (81), `Editor` (82), `EditorPage` (83), strona główna (86), `AuthPage` (88), galeria (90) i panel (92–95).

Co piszesz: `baseURL: '/api'`, `withCredentials: true`, `timeout` 10 s.

`ImageField` używa go tylko do pobrania podpisanego adresu. Sam plik wysyła do R2 zwykłym `axios`, bo to inna domena i nie chcemy tam doklejać `/api` ani ciasteczek.

Wiki: 9.6.

### 46. `frontend/src/api/errors.js`

Zamienia błąd żądania na komunikat dla użytkownika.

Potrzebuje: `lang.js` (43).

Używają go formularze i miejsca, które pokazują błędy: `useAutosave` (67), `ImageField` (76), `PublishModal` (81), `EditorPage` (83), `AuthPage` (88), galeria (90), panel (92–95).

Co piszesz: `getErrorMessage(err, fallback)`: pole `error` z odpowiedzi serwera, komunikat „serwer nie odpowiada”, gdy odpowiedzi nie było, albo komunikat ogólny.

Wiki: 9.6.

### 47. `frontend/src/site.js`

Adres opublikowanych stron do wyświetlania w interfejsie.

Potrzebuje: zmiennej z pliku 11.

Używają go: okno publikacji (81), które pokazuje domenę przed polem adresu i link do strony, oraz lista stron (92), która pokazuje adres każdej opublikowanej strony.

Co piszesz: `SITE_URL` (z `VITE_SITE_URL` albo bieżąca domena) i `SITE_HOST`.

Wiki: 9.6.

### 48. `frontend/src/context/AuthContext.jsx`

Informacja „kto jest zalogowany” dostępna w całej aplikacji.

Potrzebuje: `client.js` (45).

Używają go:

- `App.jsx` (96): `AuthProvider` obejmuje całą aplikację,
- `ProtectedRoute` (49): czy wpuścić, czy odesłać na logowanie,
- `AppLayout` (50): inne przyciski dla zalogowanego, wylogowanie,
- strona główna (86) i galeria (90): dokąd prowadzą przyciski,
- `AuthPage` (88): `login` po udanym logowaniu i przekierowanie zalogowanego,
- `Account.jsx` (95): `login` z nowymi danymi po zmianie imienia lub e-maila,
- `SettingsTab.jsx` (94): `logout` po usunięciu konta.

Co piszesz: stan `user` i `isAuthLoading`, sprawdzenie `GET /auth/me` przy starcie, `login(user)`, `logout()` (czyści stan nawet przy błędzie), `AuthProvider`, `useAuth`.

Hook `useAuth` możesz wydzielić do osobnego pliku, wtedy ESLint przestaje zgłaszać błąd `react-refresh`.

Wiki: 9.5.

### 49. `frontend/src/assets/components/ProtectedRoute.jsx`

Odsyła gościa z panelu i edytora na logowanie.

Potrzebuje: `AuthContext` (48).

Używa go: `App.jsx` (96), które owija nim `/account` i obie trasy edytora.

Co piszesz: przy `isAuthLoading` nic nie rysujesz, gościa przekierowujesz na `/login?next=...` z `replace`, zalogowanemu pokazujesz `children`.

Wiki: 9.5.

### 50. `frontend/src/assets/components/AppLayout.jsx`

Wspólna nawigacja i stopka.

Potrzebuje: `AuthContext` (48), `lang.js` (43), `LangButton` (44), `public/logo.svg` (12).

Używa go: `App.jsx` (96) jako trasa układu dla strony głównej, logowania, rejestracji, galerii i panelu.

Co piszesz: `Logo`, `Navbar` (linki zależne od zalogowania przez `NavLink`, wylogowanie z przejściem na `/`, `LangButton`), `Footer` (opis, linki, w tym `/#pricing`, rok) i `AppLayout` (`.layout`, `Navbar`, `<main>` z `<Outlet />`, `Footer`).

Na potem: przewinięcie do `/#pricing` obsłuży strona główna (86).

Wiki: 9.7.

### 51. `frontend/src/assets/shared/fonts.js`

Lista czcionek, które można wybrać w szablonach.

Używają go:

- `themeOptions.js` (56) i `PortfolioMinimal.jsx` (58): `fontStack`, żeby zamienić nazwę czcionki na wartość CSS,
- `FontField` (71), `StyledTextField` (74), `PresetField` (73): lista do wyboru i podgląd kroju,
- `PreviewFrame` (80) i `Editor` (82): `GOOGLE_FONTS_URL`, żeby czcionki działały w podglądzie i w polach,
- `renderPage.jsx` (65): `FONTS`, żeby opublikowana strona pobierała tylko użyte czcionki.

Co piszesz: `FONTS` (nazwa, wartość CSS, fragment adresu Google Fonts), `GOOGLE_FONTS_URL`, `fontStack(name)`.

Wiki: 9.8.

### 52. `frontend/src/pages/account/format.js`

Formatowanie dat, cen i nazw planów.

Potrzebuje: `lang.js` (43).

Używają go: strona główna (86) do cen w cenniku, `PagesTab` (92) do dat zmian i usunięcia, `PlanTab` (93) do cen, dat i nazw planów, `Account.jsx` (95) do daty dołączenia i plakietki planu.

Co piszesz: `formatDate` (język z `getLang`), `formatPrice` (grosze na złotówki przez `Intl.NumberFormat`), `planLabel`.

Wiki: 12.8.

## 3.2 Szablony

Szablon to trzy pliki: style, komponent i definicja. Definicja importuje oba pozostałe, więc piszesz ją na końcu.

### 53. `frontend/src/pages/templates/assets.js`

Adres zdjęć domyślnych szablonów.

Używają go: definicje wszystkich pięciu szablonów (58–62) w `defaultContent`.

Co piszesz: `templateImage(path)` z domeną `cdn.pg-craft.com/templates` albo wartością `VITE_ASSETS_URL`.

Wiki: 10.6.

### 54. `frontend/src/pages/templates/maps.js`

Link do mapy dla sekcji kontaktu.

Używają go: komponenty `LocalBusiness`, `Bistro` i `EventInvite` (59–61).

Co piszesz: `mapsLink(mapUrl, address)`: własny link do mapy albo wyszukiwanie w Google Maps z adresu.

Wiki: 10.6.

### 55. `frontend/src/pages/templates/seo.js`

Wartości domyślne i pola SEO: tytuł, opis, obrazek przy udostępnianiu linku.

Używają go: `registry.js` (63), który dokleja je do każdego szablonu. Wartości trafiają potem do `<head>` w `renderPage.jsx` (65).

Wiki: 10.6.

### 56. `frontend/src/pages/templates/themeOptions.js`

Ustawienia wyglądu wspólne dla wszystkich szablonów.

Potrzebuje: `fonts.js` (51).

Używają go: komponenty szablonów (58–62) przez `themeAttributes` na głównym elemencie oraz `registry.js` (63), który dokleja pola „Efekty”, wartości domyślne i pole presetów.

Co piszesz: wartości domyślne efektów, skalę zaokrągleń, `readableOn(color)` (czarny czy biały tekst na danym kolorze), `themeAttributes(theme)` (zmienne CSS i atrybuty `data-motion`, `data-hover`), pola sekcji „Efekty”, `presetField(presets)`.

Wiki: 10.4.

### 57. `frontend/src/pages/templates/themeOptions.css`

Animacje i efekty najechania sterowane atrybutami z `themeAttributes`.

Używa go: `registry.js` (63), który importuje go jako tekst (`?inline`) i dokleja do CSS każdego szablonu.

Co piszesz: wjazd sekcji przy przewijaniu dla `data-motion`, efekty przycisków i kart dla `data-hover`, wyłączenie animacji przy „ogranicz ruch”.

Wiki: 10.5.

### 58. Szablon `portfolioMinimal/`

Pierwszy szablon. Na nim zrozumiesz cały mechanizm.

Potrzebuje: `themeOptions.js` (56), `fonts.js` (51), `assets.js` (53).

Używa go: `registry.js` (63). Komponent jest potem rysowany w podglądzie edytora (82) i w paczce SSR (65).

Co piszesz:

1. `portfolioMinimal.module.css`: style szablonu, kolory i czcionki tylko przez zmienne z `themeAttributes`,
2. `PortfolioMinimal.jsx`: dostaje `content`, rozwija `themeAttributes(content.theme)` na głównym elemencie i rysuje sekcje. Bez stanu, efektów i zapytań do API, bo ten sam komponent renderuje się na serwerze. Puste pola ukrywają elementy,
3. `definition.js`: `key`, `name`, `category`, `version`, `component`, `css` (ten sam plik CSS z `?inline`, czyli jako tekst), `presets`, `defaultContent`, `fields` (etykiety po polsku, dla list także `itemLabel` i `addLabel`).

Wiki: 10.1–10.2, 10.7.

### 59–62. Szablony `localBusiness/`, `bistro/`, `eventInvite/`, `resumeClassic/`

Po trzy pliki, jak w szablonie 58. Trzy pierwsze używają też `maps.js` (54). W komponentach przydadzą się funkcje pomocnicze `telHref`, `initials` i `displayUrl`.

Używa ich: `registry.js` (63).

Każdy szablon zapisz osobnym commitem.

Wiki: 10.7.

### 63. `frontend/src/pages/templates/registry.js`

Jedyne miejsce, które zna wszystkie szablony.

Potrzebuje: definicji szablonów (58–62), `seo.js` (55), `themeOptions.js` (56), `themeOptions.css` (57).

Używają go: `renderPage.jsx` (65) przy publikacji, `EditorPage` (83), żeby wybrać szablon do edycji, galeria (90), żeby pominąć szablony z bazy, które nie mają kodu.

Co piszesz: `withSeo`, `withThemeOptions` (presety na początek formularza, „Efekty” na koniec, CSS efektów, domyślne efekty), `prepare`, obiekt `templates` i `getTemplate(key)`.

Wiki: 10.3.

### 64. `frontend/src/pages/editor/contentState.js`

Operacje na treści strony. Leży w katalogu edytora, ale piszesz go już teraz, bo jedna z jego funkcji jest potrzebna paczce SSR.

Używają go: `renderPage.jsx` (65) przez `withDefaults`, `PageEdit` (79) przez `getIn` do odczytu wartości pola, `Editor` (82) przez `contentReducer` i `withDefaults`.

Co piszesz: `getIn`, `setIn` (kopia obiektu z jedną zmienioną wartością), `contentReducer` z akcjami `set` i `reset`, `withDefaults(defaults, saved)`.

Wiki: 11.3.

### 65. `frontend/src/ssr/renderPage.jsx`

Zamienia treść strony na pełny dokument HTML.

Potrzebuje: `registry.js` (63), `contentState.js` (64), `fonts.js` (51).

Używa go: `npm run build:ssr`, które kompiluje go do `backend/ssr/renderPage.cjs`. Tę paczkę wczytuje `render.js` (21) przy publikacji w `routes/pages.js` (34).

Co piszesz: `escapeHtml`, `collectFonts` (rekurencyjnie zbiera użyte czcionki), `fontsLink`, `renderPage({ templateKey, content, title })`: szablon z rejestru, `withDefaults`, `renderToStaticMarkup`, `<head>` z tytułem, opisem i znacznikami Open Graph, link do czcionek, CSS w `<style>`.

Sprawdź: `npm run build:ssr` tworzy paczkę. Dopisz publikację do `test.http`. Na planie free dostaniesz `PLAN_LIMIT`, więc dodaj w bazie ręcznie aktywną subskrypcję planu basic dla swojego konta. Opublikowana strona jest pod `localhost:3000/twoj-adres`.

Wiki: 13.1.

Commit: „Szablony i generowanie HTML”.

# 4. Edytor, strony i złożenie aplikacji

## 4.1 Edytor

Dane w edytorze płyną tak: pole zgłasza nową wartość, `PageEdit` zamienia ją na akcję `set` ze ścieżką, reducer tworzy nową treść, a `Editor` rysuje szablon z tą treścią w ramce podglądu. Pliki idą od dołu tego łańcucha.

### 66. `frontend/src/pages/editor/editorContext.js`

Pole zdjęcia, także w elemencie listy, potrzebuje funkcji `ensurePageId`. Kontekst dostarcza ją bez przekazywania przez każdy poziom komponentów.

Używają go: `Editor` (82) jako `Provider` i `ImageField` (76) przez `useEditorContext`.

Co piszesz: `EditorContext` z domyślną funkcją zwracającą `null` i `useEditorContext`.

Wiki: 11.6.

### 67. `frontend/src/pages/editor/useAutosave.js`

Zapis zmian bez przycisku „Zapisz”.

Potrzebuje: `client.js` (45), `errors.js` (46).

Używa go: `Editor` (82). Zwraca mu status zapisu do paska, `pageId` i `ensurePageId`, które idzie do kontekstu (66) i okna publikacji (81).

Co piszesz: porównanie bieżącej treści (jako JSON) z zapisaną, `ensurePageId` (strona powstaje w bazie dopiero przy pierwszej zmianie i tylko raz), odliczanie sekundy po ostatniej zmianie i `PATCH`, status, błąd, `useRef` na najnowsze wartości.

Wiki: 11.5.

### 68–71. Pola `TextField`, `TextareaField`, `ColorField`, `FontField`

Najprostsze pola. Każde dostaje `label`, `value` i `onChange` (oraz `field` i `type`) i nie wie nic o ścieżkach w treści.

Potrzebują: `lang.js` (43), a `FontField` także `fonts.js` (51).

Używają ich: `fieldTypes.js` (78), a `TextField` i `TextareaField` także `ListField` (77) dla pól elementów listy.

Co piszesz: `TextField` (typy `url` i `email`, podpowiedź o `https://`), `TextareaField`, `ColorField` (próbnik koloru i zapis szesnastkowy), `FontField` (każda opcja napisana swoją czcionką, opcja „jak w motywie”).

Wiki: 11.8.

### 72–75. Pola `ChoiceField`, `PresetField`, `StyledTextField`, `LinksField`

Potrzebują: `fonts.js` (51) w `PresetField` i `StyledTextField`, `lang.js` (43) w `StyledTextField` i `LinksField`.

Używa ich: `fieldTypes.js` (78).

Co piszesz: `ChoiceField` (przyciski jednokrotnego wyboru w roli `radiogroup`, dla sekcji „Efekty”), `PresetField` (karty presetów, zaznaczony ten, który pasuje do motywu, kliknięcie łączy preset z motywem), `StyledTextField` (tekst z własną czcionką i kolorem albo „jak w motywie”), `LinksField` (pary nazwa i adres, dodawanie i usuwanie).

Wiki: 11.8.

### 76. `frontend/src/pages/editor/fields/ImageField.jsx`

Wgrywanie zdjęć. Piszesz go przed `ListField`, bo lista z niego korzysta.

Potrzebuje: `client.js` (45), `errors.js` (46), `editorContext.js` (66), `lang.js` (43).

Używają go: `fieldTypes.js` (78) dla pól typu `image` i `ListField` (77) dla zdjęć w elementach listy.

Co piszesz: miniatura, pole adresu, przyciski „Wgraj” i „Usuń”, sprawdzenie typu i rozmiaru (15 MB), zmniejszenie do 1600 px szerokości i zapis jako WebP, `ensurePageId`, `POST /uploads/presign`, `PUT` do R2 z paskiem postępu, `onChange(publicUrl)`.

Wiki: 11.9.

### 77. `frontend/src/pages/editor/fields/ListField.jsx`

Lista elementów, np. dań, usług albo projektów.

Potrzebuje: `TextField`, `TextareaField`, `ImageField` (68, 69, 76), `lang.js` (43).

Używa go: `fieldTypes.js` (78).

Co piszesz: każdy element jako `<details>` z tytułem z pierwszego pola albo „{itemLabel} N”, przyciski w górę, w dół i usuń, „Dodaj” z `addLabel`, a przy każdej zmianie cała nowa tablica.

Wiki: 11.8.

### 78. `frontend/src/pages/editor/fields/fieldTypes.js`

Mapa typ pola → komponent. Dzięki niej formularz nie ma osobnego `if` dla każdego typu.

Potrzebuje: wszystkich pól (68–77).

Używa go: `PageEdit` (79).

Wiki: 11.8.

### 79. `frontend/src/pages/editor/PageEdit.jsx`

Generuje cały formularz z definicji szablonu. Dlatego nowy szablon nie wymaga zmian w edytorze.

Potrzebuje: `fieldTypes.js` (78), `contentState.js` (64).

Używa go: `Editor` (82) w panelu po lewej.

Co piszesz: unikalne nazwy sekcji, każda jako `<details>` (dwie pierwsze otwarte), komponent pola z `fieldTypes`, wartość z `getIn`, `onChange`, który wysyła akcję `set` ze ścieżką pola.

Wiki: 11.7.

### 80. `frontend/src/pages/editor/PreviewFrame.jsx`

Podgląd w `<iframe>`: własne style szablonu i prawdziwy układ na szerokości telefonu.

Potrzebuje: `fonts.js` (51).

Używa go: `Editor` (82), który wkłada do niego komponent szablonu.

Co piszesz: pusty dokument w `srcDoc`, po załadowaniu `<style>` z CSS szablonu, link do czcionek, zerowy margines `body`, obsługa kliknięć w linki (kotwice przewijają, zewnętrzne otwierają się w nowej karcie), `createPortal` do `body` ramki, podmiana CSS przy zmianie.

Wiki: 11.10.

### 81. `frontend/src/pages/editor/PublishModal.jsx`

Okno wyboru adresu i publikacji.

Potrzebuje: `client.js` (45), `errors.js` (46), `lang.js` (43), `site.js` (47).

Używa go: `Editor` (82) po kliknięciu „Opublikuj” albo „Aktualizuj”.

Co piszesz: `slugify` z tytułu, sprawdzanie adresu 400 ms po ostatnim znaku (flaga `ignore`, wynik ważny tylko dla bieżącego adresu), „Opublikuj” albo „Aktualizuj” i „Wyłącz publikację” z blokadą przycisków, link do opublikowanej strony, link do planów przy `PLAN_LIMIT`, zamykanie Escape i kliknięciem w tło, blokada przewijania strony pod oknem.

Wiki: 11.11.

### 82. `frontend/src/pages/editor/Editor.jsx`

Składa edytor w całość.

Potrzebuje: `useAutosave` (67), `editorContext` (66), `contentState` (64), `PreviewFrame` (80), `PageEdit` (79), `PublishModal` (81), `fonts.js` (51), `LangButton` (44), `client.js` (45).

Używa go: `EditorPage` (83).

Co piszesz: stan urządzenia, panelu, tytułu, publikacji i okna, `useReducer` z `withDefaults`, `createPage` (`POST /pages` i `history.replaceState` na `/editor/{id}`), `useAutosave`, `EditorContext.Provider`, otwieranie okna publikacji przez `ensurePageId`, link do czcionek w `<head>`, pasek górny (powrót, tytuł, plakietka, status, komputer i telefon, `LangButton`, reset, publikacja), panel z `PageEdit`, podgląd z `PreviewFrame`, przełącznik formularza i podglądu na telefonie, `PublishModal`.

Wiki: 11.4.

### 83. `frontend/src/pages/editor/EditorPage.jsx`

Decyduje, co edytować: nowy szkic z szablonu czy istniejącą stronę.

Potrzebuje: `Editor` (82), `registry.js` (63), `client.js` (45), `errors.js` (46).

Używa go: `App.jsx` (96) dla `/editor/:id` i `/editor/new/:templateKey`.

Co piszesz: dla nowej strony szkic w pamięci bez `id`, dla istniejącej pobranie z API (flaga `ignore`, napis „Ładowanie…”, komunikat błędu z linkiem do listy stron) i `Editor` z `key`.

Wiki: 11.2.

### 84. `frontend/src/pages/editor/editor.css`

Jasny wygląd edytora, niezależny od części publicznej.

Używają go: `Editor.jsx` (82) i `EditorPage.jsx` (83), które go importują.

Co piszesz: `:root` ze zmiennymi `--ui-*`, klasy `ed-*`: siatka (pasek 60 px, panel 380 px, podgląd), sekcje, pola, przyciski, przełączniki, plakietki, status zapisu, okno publikacji, `@media` (poniżej 760 px formularz i podgląd na przemian), „ogranicz ruch”.

Oryginał ma 1279 linii. Napisz własny, krótszy.

Wiki: 11.12.

Commit: „Edytor”.

## 4.2 Strony publiczne i panel konta

### 85–86. `frontend/src/pages/home/home.css` i `Home.jsx`

Strona główna.

Potrzebuje: `client.js` (45), `AuthContext` (48), `lang.js` (43), `format.js` (52), `public/home/*` i `thumbnails/*` (12).

Używa go: `App.jsx` (96) dla `/`.

Co piszesz w `home.css`: hero z gradientem, sekcje w kolumnie, poświatę pod zrzutami, karty szablonów, karty cennika w trzech wersjach kolorów, przycisk `btn-purple`, `@media`.

Co piszesz w `Home.jsx`: pobranie planów i szablonów, przewinięcie do `#pricing`, `planLink` (gość przez rejestrację z `next`), filtry kategorii, hero z liczbami z danych, sekcje ze zrzutami, karty szablonów z kolorowymi plakietkami, cennik.

Wiki: 12.1.

### 87–88. `frontend/src/pages/auth/auth.css` i `AuthPage.jsx`

Logowanie i rejestracja w jednym komponencie.

Potrzebuje: `client.js` (45), `errors.js` (46), `AuthContext` (48), `lang.js` (43).

Używa go: `App.jsx` (96) dla `/login` i `/register`. Trafiają tu też `ProtectedRoute` (49), galeria (90) i strona główna (86), z parametrem `next`.

Co piszesz w `AuthPage.jsx`: `safePath`, jeden obiekt formularza i funkcję `update`, `destination`, `<Navigate>` dla zalogowanego, wysłanie zależne od trybu, `login(user)`, komunikat błędu, link do drugiego trybu z przeniesionym `next`.

Wiki: 12.2.

### 89–90. `frontend/src/pages/templateGallery/templateGallery.css` i `TemplateGallery.jsx`

Galeria szablonów.

Potrzebuje: `client.js` (45), `errors.js` (46), `AuthContext` (48), `lang.js` (43), `registry.js` (63).

Używa go: `App.jsx` (96) dla `/templates`. Prowadzą tu linki z nawigacji (50), strony głównej (86) i panelu (92).

Co piszesz: pobranie szablonów i pominięcie tych bez kodu (`getTemplate`), filtry, karty, `chooseTemplate` (zalogowany do edytora, gość na rejestrację z `next`).

Wiki: 12.3.

### 91. `frontend/src/pages/account/account.css`

Style panelu konta.

Używa go: `Account.jsx` (95), który go importuje. Klasy wykorzystują też zakładki (92–94).

Co piszesz: nagłówek panelu, zakładki z podkreśleniem aktywnej, karty liczników z paskiem postępu, wiersze listy stron, układ ustawień.

Wiki: 12.4.

### 92. `frontend/src/pages/account/PagesTab.jsx`

Zakładka „Moje strony”.

Potrzebuje: `client.js` (45), `errors.js` (46), `lang.js` (43), `site.js` (47), `format.js` (52).

Używa go: `Account.jsx` (95).

Co piszesz: `UsageCard`, pobranie listy, liczniki (z `usage`, dopóki lista się ładuje), usuwanie z potwierdzeniem, ostrzeżenie o szkicach do usunięcia, wiersze z adresem, statusem albo datą usunięcia, „Edytuj” i „Usuń”, widok pustej listy.

Wiki: 12.5.

### 93. `frontend/src/pages/account/PlanTab.jsx`

Zakładka „Plan i płatności”.

Potrzebuje: `client.js` (45), `errors.js` (46), `lang.js` (43), `format.js` (52).

Używa go: `Account.jsx` (95), który przekazuje mu `reloadAccount` jako `onChange`.

Co piszesz: pobranie planów, obsługę powrotu ze Stripe (synchronizacja, komunikat, wyczyszczenie adresu, `onChange`; dodaj flagę `ignore`, której brakuje w oryginale), `run`, `openStripe`, `changePlan` z potwierdzeniem, `undoScheduled`, `choose`, `buttonLabel`, kartę bieżącego planu, komunikaty, karty planów.

Wiki: 12.6.

### 94. `frontend/src/pages/account/SettingsTab.jsx`

Zakładka „Ustawienia”.

Potrzebuje: `client.js` (45), `errors.js` (46), `AuthContext` (48), `lang.js` (43).

Używa go: `Account.jsx` (95), który przekazuje mu `handleUserUpdated`.

Co piszesz: `FormMessage`, hook `useSubmit`, formularze profilu, e-maila, hasła (z porównaniem powtórzenia przed wysłaniem) i usunięcia konta (pole potwierdzenia, `logout`, przejście na `/`).

Wiki: 12.7.

### 95. `frontend/src/pages/account/Account.jsx`

Panel konta, który łączy trzy zakładki.

Potrzebuje: zakładek (92–94), `account.css` (91), `client.js` (45), `errors.js` (46), `AuthContext` (48), `lang.js` (43), `format.js` (52).

Używa go: `App.jsx` (96) dla `/account`. Prowadzą tu nawigacja (50), Stripe po płatności, okno publikacji (81) i przyciski cennika (86).

Co piszesz: zakładkę z adresu, pobranie `/account` ze wzorcem `reloadKey`, `reloadAccount` przez `useCallback`, `handleUserUpdated`, nagłówek, przyciski zakładek i aktywną zakładkę z potrzebnymi danymi.

Wiki: 12.4.

## 4.3 Złożenie aplikacji

### 96. `frontend/src/App.jsx`

Mapa adresów aplikacji.

Potrzebuje: `AuthContext` (48), `AppLayout` (50), `ProtectedRoute` (49), wszystkich widoków (83, 86, 88, 90, 95).

Używa go: `main.jsx` (97).

Co piszesz: `AuthProvider`, `BrowserRouter`, trasę układu z `AppLayout` i w niej `/`, `/login`, `/register` (z różnymi `key`), `/templates`, `/account` w `ProtectedRoute`, a poza układem dwie trasy edytora w `ProtectedRoute`.

Wiki: 9.4.

### 97. `frontend/src/main.jsx`

Punkt startowy Reacta.

Potrzebuje: `App.jsx` (96), `index.css` (41).

Używa go: `index.html` (10).

Co piszesz: import `index.css`, `createRoot`, `<App />` w `StrictMode`.

Sprawdź: uruchom `npm run dev` w obu folderach i przejdź scenariusze z wiki 20.5: rejestracja, galeria, edytor, autozapis, zdjęcie, publikacja, zakup planu kartą testową `4242 4242 4242 4242`, obniżenie planu, ustawienia, zmiana języka, widok na telefonie.

Wiki: 9.3.

Commit: „Strony publiczne, panel konta i złożenie aplikacji”.

# 5. Wdrożenie

### 98. `.dockerignore`

Czego nie kopiować do obrazu Dockera: `node_modules`, `dist`, `backend/ssr`, `backend/.env`, `.git`.

Używa go: `docker build`, uruchamiany przez `docker compose` (100).

Wiki: 4.6.

### 99. `Dockerfile`

Przepis na trzy obrazy.

Potrzebuje: obu `package.json` (2, 7), `prisma7.config.ts` (4), `nginx/default.conf` (101).

Używa go: `docker-compose.yml` (100), które buduje z niego kontenery `app` i `web`.

Co piszesz: etap `frontend` (instalacja, `build` i `build:ssr`), etap `app` (backend, `prisma generate`, kopia paczki SSR z poprzedniego etapu, `NODE_ENV=production`, użytkownik `node` zamiast root), etap `web` (nginx z konfiguracją i plikami `dist`). Ścieżki dla jednopoziomowego folderu `frontend`.

Wiki: 14.2.

### 100. `docker-compose.yml`

Trzy kontenery uruchamiane razem.

Potrzebuje: `Dockerfile` (99), `.env` na serwerze.

Używa go: polecenie `docker compose up -d --build` na serwerze.

Co piszesz: `db` (PostgreSQL z wolumenem na dane i hasłem z `.env`), `app` (backend z `DATABASE_URL` wskazującym na kontener `db`), `web` (nginx, porty 80 i 443, certyfikaty).

Wiki: 14.3.

### 101. `nginx/default.conf`

Pierwszy punkt dla każdego żądania. Decyduje, czy zwrócić plik, `index.html` aplikacji, czy przekazać żądanie do Express.

Używa go: etap `web` w Dockerfile (99).

Co piszesz: przekierowanie HTTP na HTTPS (poza weryfikacją certyfikatu), przekierowanie `www`, certyfikaty, gzip, nagłówki dla Express, `/api/` do Express, `/assets/` z długim cache, trasy SPA (te same co w `App.jsx`, 96) jako `index.html` bez cache, a wszystko inne jako plik statyczny albo Express (opublikowane strony z `site.js`, 37).

Wiki: 14.4.

### 102. `README.md`

Twój opis projektu: czym jest, jakie technologie, jak uruchomić lokalnie (baza, `.env`, `db:push`, seed, `build:ssr`, dwa serwery) i jak wdrożyć.

Commit: „Wdrożenie”. Aplikacja jest kompletna.
