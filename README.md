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
npm start             # http://localhost:4200 (proxy: /api → localhost:8080, /images → localhost:8088)
npm test
npm run build         # wynik w dist/hiccup-frontend/browser
```

Klient API (`src/app/api/`) generuje się sam przed `start`, `test` i `build`; ręcznie: `npm run generate:api`.

### Obrazki postaci

Obrazki serwuje osobny kontener z sąsiedniego katalogu `hiccup-images` (`docker compose up -d`, port 8088).
Jest opcjonalny: bez niego aplikacja działa normalnie, tylko nie pokazuje obrazków.

### Node w kontenerze Dockera

Gdy na hoście nie ma odpowiedniego Node, wszystko można uruchomić w kontenerze. Źródła zostają na hoście,
a skrypt kopiuje zmiany do kontenera i przekazuje w nim `localhost:8080` do backendu.

Backend uruchomiony z Docker Compose (`hiccup-be`): kontener działa w sieci backendu, a `HICCUP_BACKEND`
wskazuje nazwę usługi. Używany jest port wewnątrz sieci (8080), a nie ten wystawiony na hoście (8087).

```bash
# tylko jeśli kontener nie istnieje; nazwę sieci pokaże `docker network ls`
docker run -dit --name hiccup_fe --network hiccup-be_default node:26-slim sh
docker network connect hiccup-images_default hiccup_fe  # raz na kontener: dostęp do serwera obrazków
export HICCUP_BACKEND=app HICCUP_IMAGES=images        # w każdym nowym terminalu
scripts/container.sh setup                            # raz na kontener: Java + npm ci
scripts/container.sh start                            # http://localhost:4200
scripts/container.sh npm test                         # dowolne polecenie npm
```

Backend uruchomiony na hoście (`./gradlew bootRun`, port 8080): nie ustawiaj `HICCUP_BACKEND`, a opcja
`--network` jest zbędna.

Inny kontener: zmienna `HICCUP_CONTAINER`. Przekierowanie `localhost:4200` wymaga dowolnego Node na hoście;
bez niego skrypt wypisuje adres kontenera (działa z hosta z Linuksem).
