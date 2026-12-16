# PageCraft: landing „Tactile Digital Studio”

Strona główna PageCraft (trasa `/`, gałąź `experiment/landing-awwwards`). Korzysta z prawdziwego
logowania (`AuthPanel`, `AuthContext`), routingu i wspólnego systemu motywów aplikacji.

```bash
cd frontend/frontend
npm install
npm run dev        # landing pod http://localhost:5173/
npm run build
```

Pliki w `components/`, z których korzystają też inne strony aplikacji: `LandingNav` i `SiteFooter`
(nawigacja i stopka podstron), `AuthPanel`, `PlanCard` (zakładka planu na koncie), `Logo`,
`ShaderGlow` i `DepthField`. Nowe komponenty landingu to `Nav`, `Footer`, `MagneticButton`,
`RevealText` i `CropMarks`; sekcje są w `sections/`.

## Koncepcja

PageCraft jako pracownia, w której składa się jeden arkusz (stronę one-page), robi jego próbę
i „drukuje” go do internetu. Z tego biorą się:

- znaczniki cięcia wokół symulatora (`components/CropMarks.jsx`),
- ziarno papieru na całej stronie (SVG `fractalNoise`, `.lx-grain` w `styles/base.css`),
- linie 1 px jak siatka składu,
- statusy i adresy w JetBrains Mono, jak na karcie zlecenia,
- publikacja jak odbicie stempla (bilet z adresem w symulatorze).

Najmocniejszy efekt jest w jednym miejscu, w symulatorze w Hero. Reszta strony jest spokojna.
Ruch, którego użytkownik sam nie wywołuje, jest tylko w Hero (sekwencja wejścia i tło:
światło z shadera i lecące miniatury); pozostałe animacje reagują na przewijanie, kursor
albo kliknięcie.

## Struktura

```
Landing.jsx                 wejście: logowanie (?auth=login|register&next=), LazyMotion, Lenis,
                            sekcje pod Hero ładowane leniwie (React.lazy + Suspense)
styles/base.css             reset w zakresie .lx, prymitywy (.lx-display, .lx-spot), ziarno
lib/
  SmoothScroll.jsx          Lenis ładowany dynamicznie (tylko mysz + tryb full) + pauza przy panelu i menu
  lenisStore.js             instancja Lenis dostępna dla hooków (useSyncExternalStore)
  useScrollTo.js            przewijanie do sekcji (Lenis albo natywnie)
  performance.js            poziom wydajności full / lite: test GPU i strażnik klatek
  motionFeatures.js         domAnimation, doładowywane przez <LazyMotion>
  useIndicator.js           przesuwany wskaźnik (kropka w nawigacji, pigułki przełączników) w CSS
  motion.js                 wspólne krzywe i sprężyny, trackPointer() dla podświetlenia
  slug.js                   slugify() i reguły adresu skopiowane z aplikacji i backendu
  useMediaQuery.js, useActiveSection.js, useTypedText.js
components/
  Nav.jsx                   nawigacja: pasek postępu, kropka aktywnej sekcji, menu mobilne
  MagneticButton.jsx        przycisk przyciągany przez kursor (sprężyny Motion)
  RevealText.jsx            odsłanianie słów spod maski
  CropMarks.jsx, Footer.jsx
sections/
  hero/                     HeroLight (shader WebGL), Simulator, DemoPage, demoData (własne przykładowe strony)
  templates/                wachlarz 3D (TemplateFan) i panel szczegółów
  process/                  przypięty scrollytelling: 6 kroków ze zrzutami
  bento/                    kafelki: konto, adres, podgląd na żywo, szkice, efekty
  pricing/                  karty planów z podświetlaną krawędzią
  closing/                  finał z CTA
```

Style komponentów są w CSS Modules, kolory w zmiennych CSS. Nie ma Tailwinda ani GSAP:
animacje robi tylko Motion (`motion/react`, komponenty `m.*`), przewijanie Lenis.

## Motywy (frontend/frontend/src/theme)

| Plik | Rola |
|---|---|
| `tokens.css` | typografia (clamp), krzywe ruchu, odstępy, promienie i obwódka fokusu; globalne, bo korzystają z nich też podstrony |
| `palettes.css` | 2 motywy z pełnym zestawem zmiennych `--lp-*`: Graphite Ember (ciemny) i Harvest (jasny) |
| `theme.js` | przełączanie motywu i przejście View Transitions od miejsca kliknięcia |
| `useTheme.js` | `usePalette()` (paleta i tryb) oraz `useTheme()` (tylko jasny / ciemny i przełącznik) |
| `ThemeToggle.jsx` | prosta ikonka Dark / Light w nawigacji |
| `index.html` | `<html data-palette="ember">`: strona od pierwszego malowania jest ciemna |

Każda wizyta zaczyna się w Graphite Ember (ciemnym). Przełącznik w nawigacji zmienia motyw
do końca wizyty; wybór nie jest nigdzie zapisywany, a ustawienie systemu nie jest czytane.
Harvest używa tej samej
rodziny pomarańczy co Ember; drobny tekst i obwódki fokusu w kolorze akcentu korzystają
z `--lp-accent-ink`, bo jasny pomarańcz na kremowym tle ma za mały kontrast.
Grafiki: przy Harvest pokazywane są pliki `.webp`, przy Graphite Ember `-dark.webp`.

Na telefonie galeria szablonów to karuzela z jedną wyśrodkowaną kartą (szczegóły pod nią
zawsze dotyczą tej karty), a proces pokazuje jeden krok naraz z kafelkami i strzałkami.
Sekcja konta ma tam trzy prostsze kafelki (bez szkiców i efektów), nagłówki sekcji i stopka
są wyśrodkowane, światło w Hero jest nieruchome, a zmiana motywu nie używa animacji koła.

## Przykładowe strony w Hero

Kreator w Hero pokazuje miniatury trzech prawdziwych szablonów: Portfolio Minimal (na starcie),
Bistro i Local Business. Teksty, kolory, czcionki i zaokrąglenia pochodzą z ich definicji
(`src/pages/templates/*/definition.js`), każdy ma trzy swoje style (`demoData.js`):

- dopóki nie wybierzesz stylu, przykład zaczyna od stylu ustawionego dla motywu landingu
  (`lightStyle` / `darkStyle`): Portfolio w obu od Monochrome (domyślny wygląd szablonu),
  Bistro i Local Business w ciemnym od swojego ciemnego wariantu, w jasnym od pierwszego;
- czcionki szablonów (`demoFonts.js`) wczytują się dopiero dla pokazywanego stylu,
  jako mały podzbiór znaków (Google Fonts `text=`); trzy kroje ma już landing;
- na starcie pobierane są tylko zdjęcia pierwszego przykładu, pozostałe 2,5 s później
  albo przy pierwszym przełączeniu;
- w szkicu najechanie na stronę pokazuje obrys i nazwę sekcji, jak w edytorze;
  po publikacji obrysy znikają;
- wszystkie trzy strony są cały czas zamontowane i tylko się przenikają
  (warianty Motion), więc szybkie przełączanie nigdy nie zostawia pustego podglądu.

## Podstrony aplikacji (/templates, /account, edytor)

Korzystają z tych samych zmiennych co landing: kolory `--lp-*` z `theme/palettes.css`,
typografia i promienie `--lx-*` z `theme/tokens.css`, ten sam przełącznik motywu.
Priorytetem jest wygoda pracy, więc ruchu jest mało i tylko tam, gdzie pokazuje zmianę:

- nawigacja (`LandingNav`, `nav.css`) to ten sam pasek co na landingu, z kropką pod bieżącą stroną;
- przesuwane podświetlenie: zakładki konta, filtr kategorii szablonów i przełącznik
  Desktop / Mobile w edytorze (hook `lib/useIndicator.js`, jak pigułki na landingu);
- po zmianie kategorii karty szablonów krótko się pojawiają (siatka ma `key={category}`);
- przyciski: akcent dla jednej głównej akcji widoku (New page, Use template w podglądzie,
  Publish), pełny kolor tekstu dla formularzy, obrys dla akcji drugorzędnych;
- karty planów (`PlanCard`, `pricing.css`) wyglądają jak cennik na landingu, bez shadera
  i przechylania; style płótna `ShaderGlow` są teraz w jego własnym pliku `shaderGlow.css`.

Podgląd szablonu w edytorze (`PreviewFrame`, iframe) nie jest stylowany: szablony
użytkowników wyglądają tak, jak zostały zaprojektowane.

**Edytor na telefonie** (do 760 px): górny pasek ma dwa rzędy (strona i status zapisu
u góry, motyw, Reset i Publish pod spodem), a pola i podgląd dzielą jeden obszar.
Przełącznik Edit / Preview na dole ekranu pokazuje jedno z nich; ukryty widok staje się
tylko niewidoczny, więc pola zachowują przewinięcie, a podgląd się nie przeładowuje.
Pola formularzy mają tam 16 px, bo iOS powiększa stronę przy mniejszym tekście.

**Zrzuty ekranu na landingu** (`public/landing/process/*`, `public/landing/account-pages*`)
pokazują obecny wygląd aplikacji w obu motywach. Zrobione w headless Edge na buildzie
z `VITE_SITE_URL=https://pg-craft.com`; dane konta „Anna / Bistro Pod Lipą” były
podstawione w przeglądarce (odpowiedzi API), baza nie była zmieniana. Obszary
podświetleń w `AccountTile.jsx` zmierzono z układu strony w chwili zrobienia zrzutu.
`live.webp` (opublikowany szablon) został bez zmian.

## Wydajność

**Dwa poziomy: `full` i `lite`** (`lib/performance.js`, atrybut `data-perf` na `<html>`).

- Światło pod kursorem ma w palecie rozmiar i siłę (`--lp-glow-size`, `--lp-glow-focus`).
  W Harvest jest mniejsze i mocniejsze, bo szeroka plama na kremowym tle wygląda jak smuga.
- Przy starcie strona tworzy kontekst WebGL z `failIfMajorPerformanceCaveat` i czyta nazwę
  renderera (`WEBGL_debug_renderer_info`). SwiftShader, llvmpipe, „Software”,
  „Microsoft Basic Render Driver” albo brak WebGL oznaczają renderowanie na procesorze: `lite`.
- Strażnik klatek: 1,5 s po załadowaniu mierzy do 45 klatek (najwyżej 2 s). Jeśli mediana
  przekracza 40 ms (poniżej 25 fps) albo w 2 s zmieściło się mniej niż 5 klatek, mierzy
  jeszcze raz po sekundzie; dopiero drugi wolny pomiar przełącza na `lite`. Pomiar,
  w trakcie którego karta była schowana, nie liczy się i jest powtarzany.
- Próg 40 ms, a nie 28 ms: przeglądarki w trybie oszczędzania energii ograniczają animacje
  do 30 fps (33 ms na klatkę), a to nie jest wolny komputer.
- Wynik nie jest zapamiętywany między wczytaniami strony. Wcześniej był w `sessionStorage`,
  więc jednorazowy fałszywy alarm (np. przełączenie karty w czasie pomiaru) wyłączał efekty
  aż do zamknięcia karty.
- Powód decyzji jest w `<html data-perf-reason>` (w trybie deweloperskim też w konsoli),
  a `?perf=full` albo `?perf=lite` w adresie wymusza poziom do testów.
- `lite` wyłącza: shader w Hero (płótno znika, zostaje ten sam blask w CSS), latające
  miniatury, Lenis, ziarno, rozmycie pod paskiem nawigacji, rozmyte tło galerii szablonów
  i dryf zrzutu konta. Treść i interakcje są te same.
- Shader: rozdzielczość płótna to połowa ekranu, przy DPR ograniczonym do 1,5 (1 na dotyku);
  pętla stoi, gdy Hero jest poza ekranem albo karta jest ukryta.

**Paczka JS**

- Komponenty `m.*` z `<LazyMotion features={…} strict>`: funkcje animacji (`domAnimation`)
  przychodzą osobnym plikiem po pierwszym renderze. Przesuwane wskaźniki działają na zmiennych
  CSS (`useIndicator`) zamiast `layoutId`, więc większy pakiet `domMax` nie jest potrzebny.
- Sekcje pod Hero, stopka, panel logowania, pole miniatur, Lenis i układ pozostałych stron
  (`AppLayout`) to osobne pliki. Linki typu `/#pricing` czekają, aż sekcja się pojawi.
- Czcionki Google są jednym żądaniem w `index.html`, a skrypt Font Awesome ma `defer`.

Pomiar przed i po (`npm run build`, początkowy JS = wejście + modulepreload):

| | Przed | Po |
|---|---|---|
| Początkowy JS | 556,7 KB (189,5 KB gzip) | 460,5 KB (160,0 KB gzip) |

Płynność przewijania (rAF w headless Edge, 1440×900). Przed zmianami renderowanie na
procesorze (SwiftShader) dawało 5–16 fps w zależności od sekcji.

| Sekcja | GPU (`full`) | Procesor (`lite`) |
|---|---|---|
| Hero | 144 fps | 41 fps |
| Szablony | 144 fps | 52 fps |
| Proces | 144 fps | 46 fps |
| Konto | 140 fps | 52 fps |

## Decyzje, które odbiegają od briefu

- **Adres strony:** `pg-craft.com/nazwa`, a nie `nazwa.pg-craft.com`, bo tak publikuje aplikacja
  (`SITE_URL/slug`, lista zarezerwowanych adresów w backendzie).
- **Sprawdzanie adresu:** `/api/slugs/check` wymaga zalogowania. Gość dostaje te same reguły
  formatu i listę zarezerwowanych słów co backend; zalogowany dostaje prawdziwą odpowiedź z API.
- **Proces:** 6 kroków z danych aplikacji (visit, register, templates, editor, plan, live).
- **Krój:** Bricolage Grotesque zamiast Syne. Jest już w produkcie (czcionka szablonów),
  „bricolage” to robienie czegoś samemu, a osie `opsz` i `wdth` dają w jednej rodzinie
  zwarty display i czytelny tekst. W dużym rozmiarze optycznym ten krój ma bardzo ciasne
  odstępy, dlatego display ma `-0.012em` zamiast `-0.04em` z briefu: przy `-0.04em` litery
  na siebie nachodziły.
- **Symulator nie kopiuje linku:** adres z dema nie istnieje, więc zamiast „Copy link” jest
  „Build yours”, które otwiera edytor z najbliższym prawdziwym szablonem (`/editor/new/:key`).

## Dostępność

- `prefers-reduced-motion`: Lenis wyłączony, shader i pole miniatur jako nieruchoma klatka,
  `MotionConfig reducedMotion="user"` wyłącza ruch transformacji, przejścia CSS są natychmiastowe.
- Klawiatura: zakładki szablonów (tablist), style i palety (radiogroup) oraz wachlarz obsługują
  strzałki. Escape zamyka menu, panel logowania i wybór palety.
- Statusy publikacji i sprawdzania adresu są ogłaszane przez `aria-live`.
