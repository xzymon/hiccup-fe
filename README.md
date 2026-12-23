# hiccup-frontend

Frontend aplikacji **Hiccup** do nauki hiragany i podstawowych słówek japońskich.
Angular (najnowszy): standalone components, signals, Angular Material.

Backend: osobne repozytorium `hiccup-backend`.

## Dokumentacja

- [docs/00-przeglad.md](docs/00-przeglad.md): cel, ćwiczenia, zasady romaji, ustalenia wspólne z backendem
- [docs/01-architektura-frontend.md](docs/01-architektura-frontend.md): architektura, struktura, ekrany
- [api/hiccup-api.yaml](api/hiccup-api.yaml): kopia kontraktu API (źródło prawdy w `hiccup-backend`)

## Uruchomienie

Wymagania: Node 26 (albo 24.15+), Java 11+ (openapi-generator) i backend na `http://localhost:8080`.

```bash
npm ci
npm run api:sync      # opcjonalnie: odśwież kontrakt z działającego backendu
npm start             # http://localhost:4200 (proxy /api → http://localhost:8080)
npm test
npm run build         # wynik w dist/hiccup-frontend/browser
```

Klient API (`src/app/api/`) generuje się sam przed `start`, `test` i `build`; ręcznie: `npm run generate:api`.

### Node w kontenerze Dockera

Gdy na hoście nie ma odpowiedniego Node, wszystko można uruchomić w kontenerze. Źródła zostają na hoście,
a skrypt kopiuje zmiany do kontenera i przekazuje `localhost:8080` do backendu na hoście.

```bash
docker run -dit --name jolly_cannon node:26-slim sh   # tylko jeśli kontener nie istnieje
scripts/container.sh setup                            # raz na kontener: Java + npm ci
scripts/container.sh start                            # http://localhost:4200
scripts/container.sh npm test                         # dowolne polecenie npm
```

Inny kontener: zmienna `HICCUP_CONTAINER`. Przekierowanie `localhost:4200` wymaga dowolnego Node na hoście;
bez niego skrypt wypisuje adres kontenera (działa z hosta z Linuksem).
