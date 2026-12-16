# PageCraft: landing „Tactile Digital Studio” (eksperyment)

Nowy landing PageCraft z gałęzi `experiment/landing-awwwards`. Kod źródłowy leży w tym folderze,
a aplikacja z `frontend/frontend` wczytuje go przez alias Vite `@landing2`. Dzięki temu landing
działa z prawdziwym logowaniem (`AuthPanel`, `AuthContext`), routingiem i systemem motywów,
a `npm run build` w `frontend/frontend` sprawdza też ten kod.

```bash
cd frontend/frontend
npm install
npm run dev        # landing pod http://localhost:5173/
npm run build
```

Powrót do poprzedniej wersji: `git checkout feature/template-photos`.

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
Landing.jsx                 wejście: logowanie (?auth=login|register&next=), Lenis, sekcje
styles/tokens.css           typografia (clamp), krzywe ruchu, odstępy
styles/base.css             reset w zakresie .lx, prymitywy (.lx-display, .lx-spot), ziarno
lib/
  SmoothScroll.jsx          Lenis (root) + pauza, gdy otwarty jest panel logowania albo menu
  useScrollTo.js            przewijanie do sekcji (Lenis albo natywnie)
  motion.js                 wspólne krzywe i sprężyny, trackPointer() dla podświetlenia
  slug.js                   slugify() i reguły adresu skopiowane z aplikacji i backendu
  useMediaQuery.js, useActiveSection.js, useTypedText.js
components/
  Nav.jsx                   nawigacja: chowanie przy scrollu, wskaźnik layoutId, menu mobilne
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
animacje robi tylko Motion (`motion/react`), przewijanie Lenis.

## Motywy (frontend/frontend/src/theme)

| Plik | Rola |
|---|---|
| `palettes.css` | 2 motywy z pełnym zestawem zmiennych `--lp-*`: Graphite Ember (ciemny) i Harvest (jasny) |
| `theme.js` | przełączanie motywu, zapis w `localStorage`, przejście View Transitions od miejsca kliknięcia |
| `useTheme.js` | `usePalette()` dla nowych komponentów, `useTheme()` zgodny ze starym API |
| `ThemeToggle.jsx` | prosta ikonka Dark / Light w nawigacji |
| `index.html` | skrypt ustawiający `data-palette` przed pierwszym malowaniem (bez mrugania) |

Klucze w `localStorage`: `pagecraft-palette` (ember albo harvest) i `pagecraft-theme`
(light/dark, zgodny ze starą wersją). Domyślny jest Graphite Ember. Harvest używa tej samej
rodziny pomarańczy co Ember; drobny tekst i obwódki fokusu w kolorze akcentu korzystają
z `--lp-accent-ink`, bo jasny pomarańcz na kremowym tle ma za mały kontrast.
Grafiki: przy Harvest pokazywane są pliki `.webp`, przy Graphite Ember `-dark.webp`.

Na telefonie galeria szablonów to karuzela z jedną wyśrodkowaną kartą (szczegóły pod nią
zawsze dotyczą tej karty), a proces pokazuje jeden krok naraz z kafelkami i strzałkami.
Sekcja konta ma tam trzy prostsze kafelki (bez szkiców i efektów), nagłówki sekcji i stopka
są wyśrodkowane, światło w Hero jest nieruchome, a zmiana motywu nie używa animacji koła.

## Przykładowe strony w Hero

Kreator w Hero pokazuje trzy własne strony (piekarnia, portfolio ilustratorki, koncert),
zrobione tylko na potrzeby dema, a nie kopie szablonów z `/templates`:

- grafika jest rysowana w CSS, a czcionki to te, które landing i tak ładuje,
  więc demo niczego nie pobiera;
- każdy styl ma wersję jasną i ciemną, zależną od motywu landingu;
- w szkicu najechanie na stronę pokazuje obrys i nazwę sekcji, jak w edytorze;
  po publikacji obrysy znikają;
- wszystkie trzy strony są cały czas zamontowane i tylko się przenikają
  (warianty Motion), więc szybkie przełączanie nigdy nie zostawia pustego podglądu.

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

## Ograniczenia

- `Dockerfile` kopiuje tylko `frontend/frontend/`, więc obraz produkcyjny nie zbuduje się
  z kodem z tego folderu. Jeśli landing zostanie, wystarczy przenieść folder do
  `frontend/frontend/src/pages/` i zmienić alias `@landing2` w `vite.config.js`.
- Stary landing (`src/pages/landing/Landing.jsx`) nie jest już podpięty pod `/`, ale został
  w repozytorium. Jego komponenty `LandingNav`, `SiteFooter`, `AuthPanel`, `PlanCard`, `Logo`
  i `DepthField` dalej są używane.
- Motion zwiększa główny pakiet JS. Do rozważenia: `LazyMotion` albo leniwe ładowanie sekcji
  poniżej Hero.
