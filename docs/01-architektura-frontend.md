# Hiccup: architektura frontendu

Przegląd projektu, zasady romaji i ustalenia wspólne z backendem: [00-przeglad.md](00-przeglad.md).
Kontrakt API (kopia z `hiccup-backend`): [`api/hiccup-api.yaml`](../api/hiccup-api.yaml).

## 1. Stos technologiczny i struktura repozytorium

| Warstwa | Wybór | Uwagi |
|---------|-------|-------|
| Framework | Angular (najnowszy) | standalone components, signals, zoneless |
| UI      | Angular Material | gotowe komponenty: mniej własnego CSS |
| Klient API | openapi-generator `typescript-angular` | generowany z `api/hiccup-api.yaml` |
| Testy   | Vitest (domyślny w nowym Angular CLI) | e2e (Playwright) później |

```
hiccup-frontend/
├── api/
│   └── hiccup-api.yaml        # KOPIA kontraktu z hiccup-backend (zatwierdzona w repo)
├── docs/                      # analizy
├── scripts/                   # api:sync
├── src/app/...                # patrz 2.2
├── proxy.conf.json            # LOCAL: /api → localhost:8080, /images → localhost:8088
├── proxy.docker.json          # DEV: to samo, ale do kontenerów w sieci hiccup-dev
├── Dockerfile, nginx.conf     # obrazy DEV oraz TEST i PROD
├── compose.{local,dev,test,prod}.yaml
├── openapitools.json          # konfiguracja openapi-generator-cli
├── package.json
├── CLAUDE.md
└── README.md
```

### Kontrakt API po stronie frontendu

- Źródłem prawdy jest `api/hiccup-api.yaml` w repozytorium **backendu**. Tutaj trzymamy kopię
  zatwierdzoną w gicie, żeby frontend budował się bez działającego backendu.
- Skrypty w `package.json`:
  - `npm run api:sync`: pobiera aktualny kontrakt z działającego backendu
    (`http://localhost:8080/hiccup-api.yaml`) do `api/hiccup-api.yaml`. Alternatywnie kopiuje
    z sąsiedniego katalogu `../hiccup-backend/api/hiccup-api.yaml`, jeśli oba repozytoria leżą obok siebie.
  - `npm run generate:api`: `@openapitools/openapi-generator-cli` z generatorem `typescript-angular`
    do `src/app/api/` (katalog generowany, w `.gitignore`). Najlepiej podpiąć pod `prestart` / `prebuild`.
- Po synchronizacji `git diff api/hiccup-api.yaml` pokazuje, co się zmieniło w API.
- Komponenty nigdy nie składają URL-i ręcznie: używają wygenerowanych serwisów (`QuizService`,
  `CatalogService`, `ProgressService` wg tagów kontraktu).
- Wygenerowany klient wymaga `HttpClient`; `basePath` ustawiamy na `''` (ten sam origin, w dev przez proxy).

## 2. Aplikacja

### 2.1 Podejście

- **Standalone components** (bez NgModules), **signals** do stanu, nowa składnia szablonów
  (`@if`, `@for`), aplikacja **zoneless** (domyślna w nowym Angularze).
- **Bez NgRx.** Stan sesji quizu mieści się w jednym serwisie z sygnałami; NgRx to dużo kodu
  szablonowego przy małym zysku.
- **Angular Material** na formularze, przyciski, karty, tabele; własny CSS tylko na kafelki z kaną.
- Czcionka z dobrą hiraganą: **Noto Sans JP** (wiele znaków wygląda inaczej w różnych krojach,
  np. `き`, `さ`, `ふ`, warto znać oba warianty: na później opcja zmiany kroju).

### 2.2 Struktura

```
src/app/
├── app.config.ts            # provideRouter, provideHttpClient, provideZonelessChangeDetection, …
├── app.routes.ts            # trasy, ładowane leniwie (loadComponent)
├── api/                     # GENEROWANE z api/hiccup-api.yaml (nie edytować, w .gitignore)
├── core/
│   ├── error.interceptor.ts # błędy Problem Details → snackbar
│   └── layout/              # pasek nawigacji, szkielet strony
├── features/
│   ├── home/                # pulpit: postęp, "ćwicz teraz" (powtórki), szybki start
│   ├── quiz/
│   │   ├── quiz-setup/      # wybór typów ćwiczeń, liczby pytań i opcji, zakresu
│   │   ├── quiz-player/     # pytanie, opcje albo pole do wpisania, informacja zwrotna, pasek postępu
│   │   ├── quiz-summary/    # wynik, lista pomyłek
│   │   └── quiz-session.store.ts   # stan sesji (signals)
│   ├── progress/
│   │   ├── kana-heatmap/    # tabela gojūon pokolorowana wg opanowania
│   │   └── confusions/      # "mylisz ぬ z め"
│   └── catalog/             # przeglądanie znaków, słówek i postaci z anime
└── shared/
    ├── character-image/     # obrazek postaci z obsługą braku pliku
    ├── kana-grid/           # tabela gojūon (katalog i mapa opanowania)
    ├── kana-tile/           # kafelek ze znakiem
    └── option-button/       # przycisk odpowiedzi (stany: neutralny / poprawny / błędny)
```

Trasy: `/` (pulpit), `/quiz/new`, `/quiz/:sessionId`, `/quiz/:sessionId/summary`, `/progress`, `/catalog`.

### 2.3 Ekran pytania (`quiz-player`)

- Pomiar czasu: od wyświetlenia pytania do kliknięcia (`performance.now()`), wysyłany jako `responseMs`.
- **Skróty klawiszowe 1–4** do wyboru opcji i **Enter/Spacja** do następnego pytania: przy dłuższej
  sesji dużo szybsze niż myszka.
- Pytania z `answerMode` = `TEXT` (`WORD_TO_ROMAJI_TYPED`, `NAME_TO_ROMAJI_TYPED`): zamiast opcji pole
  tekstowe z automatycznym fokusem. **Enter** sprawdza, a po odpowiedzi przechodzi dalej. Pustego pola nie
  wysyłamy (liczyłoby się jako błąd); do pominięcia służy "Nie wiem". Poprawność ocenia tylko backend.
- Po odpowiedzi: zaznaczenie poprawnej (i ewentualnie mojej błędnej) opcji + panel informacji
  zwrotnej: kana, **Hepburn**, *Kunrei* (jeśli się różni), tłumaczenie, a dla postaci seria.
- Po **poprawnej** odpowiedzi w ćwiczeniu z postaciami: obrazek postaci (`feedback.imagePath`). W katalogu
  obrazek jest w oknie po kliknięciu wiersza, nie w tabeli. Pliki serwuje osobny kontener (`hiccup-images`)
  pod `/images/`; gdy pliku nie ma, quiz go pomija, a katalog pokazuje "Brak obrazka".
- Sesja ma swój URL, więc odświeżenie strony nie gubi postępu (`GET /api/sessions/{id}`;
  pytania z odpowiedzią mają pole `result`, od pierwszego bez niego zaczynamy dalej).
- Treść pytania i opcji stylujemy wg `promptKind` / `optionKind` (`KANA` duża czcionka japońska,
  `ROMAJI` i `POLISH` zwykła).
- Liczba opcji jest różna dla znaków (3–4) i słówek (2–3), układ przycisków musi to obsłużyć.

```
┌──────────────────────────────────────┐
│  Pytanie 7 / 20          ████████░░  │
│                                      │
│                ねこ                   │
│                                      │
│   [1] neko    [2] neto    [3] reko   │
│                                      │
│  ✔ ねこ: neko                        │
│    kot                    [Dalej ⏎]  │
└──────────────────────────────────────┘
```

### 2.4 Development

- `ng serve` z `proxy.conf.json` (`/api` → `http://localhost:8080`): ten sam origin, bez CORS.
- Uruchamianie: [LOCAL.md](../LOCAL.md) (kod z dysku, Node z kontenera) albo całość w kontenerach: [DEV.md](../DEV.md).

### 2.5 Wdrożenie

Instrukcje: [PROD.md](../PROD.md), próba przed wdrożeniem: [TEST.md](../TEST.md). Statyczny build (`ng build`) serwuje nginx, który przekazuje `/api/**`
do backendu, a `/images/**` do serwera obrazków. Frontend i backend są wtedy pod jednym originem: bez CORS, a logowanie z sesją
w ciasteczku (etap 2) działa od razu. Ochronę CSRF (ciasteczko `XSRF-TOKEN` → nagłówek `X-XSRF-TOKEN`)
Angular `HttpClient` obsługuje automatycznie dla żądań do tego samego originu.

## 3. Kolejność prac (frontend)

1. Szkielet (Angular CLI, Material, Noto Sans JP), skrypty `api:sync` / `generate:api`, proxy.
2. Przeglądanie znaków (`/catalog`): proste sprawdzenie, że klient API działa.
3. Quiz dla znaków: ustawienia sesji → ekran pytania (skróty 1–4, Enter) → podsumowanie.
4. Quiz ze słówek (te same ekrany, inne typy ćwiczeń; tłumaczenia w informacji zwrotnej).
5. Wpisywanie romaji: słówka i zwroty oraz postacie z anime (wybór serii w ustawieniach sesji).
6. Ekrany postępu: mapa opanowania na tabeli gojūon, pomyłki, pulpit z powtórkami.
7. Logowanie (gdy backend dostanie Spring Security).
