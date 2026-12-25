# hiccup-frontend

Frontend aplikacji do nauki hiragany i słówek japońskich. Dokumentacja projektowa w `docs/`
(zacznij od `docs/00-przeglad.md`); dokumentację prowadzimy po polsku.

## Ustalenia, których trzymamy się bez ponownego pytania

- Angular (najnowszy): standalone components, signals, nowa składnia szablonów (`@if`, `@for`), zoneless.
  Bez NgModules i bez NgRx (stan w serwisach z sygnałami).
- Angular Material; czcionka Noto Sans JP dla kany.
- `api/hiccup-api.yaml` to **kopia** kontraktu; źródło prawdy jest w `hiccup-backend`. Nie zmieniamy API
  tutaj: potrzebna zmiana API = zmiana w repozytorium backendu, potem `npm run api:sync`.
- Klient HTTP wyłącznie z openapi-generator (`typescript-angular`) do `src/app/api/` (generowany,
  w `.gitignore`, nie edytować). Bez ręcznie składanych URL-i.
- Frontend nie zna poprawnej odpowiedzi przed wysłaniem wyboru; poprawność przychodzi w `AnswerResult`.
- Romaji: w pytaniach i opcjach tylko Hepburn; Kunrei w informacji zwrotnej, tylko gdy się różni.
- Ekran pytania: skróty klawiszowe 1–4 i Enter; pomiar `responseMs` przez `performance.now()`.
- LOCAL: `proxy.conf.json` (`/api` → `http://localhost:8080`, `/images` → `http://localhost:8088`), DEV: `proxy.docker.json`;
  produkcyjnie ten sam origin przez nginx (`nginx.conf`). Zmiana ścieżek proxy = zmiana we wszystkich trzech plikach.
- `docs/00-przeglad.md` jest wspólny z repozytorium backendu: po zmianie przypomnij o skopiowaniu.
