# hiccup-frontend

Frontend aplikacji **Hiccup** do nauki hiragany i podstawowych słówek japońskich.
Angular (najnowszy): standalone components, signals, Angular Material.

Backend: osobne repozytorium `hiccup-backend`.

## Dokumentacja

- [docs/00-przeglad.md](docs/00-przeglad.md): cel, ćwiczenia, zasady romaji, ustalenia wspólne z backendem
- [docs/01-architektura-frontend.md](docs/01-architektura-frontend.md): architektura, struktura, ekrany
- [api/hiccup-api.yaml](api/hiccup-api.yaml): kopia kontraktu API (źródło prawdy w `hiccup-backend`)

## Uruchomienie

| Wariant | Do czego | Backend i obrazki | Aplikacja |
|---------|----------|-------------------|-----------|
| [PROD](PROD.md) | używanie aplikacji | PROD | http://localhost:8086 |
| [TEST](TEST.md) | próba nowej wersji na kopii PROD | TEST | http://localhost:8096 |
| [DEV](DEV.md) | wszystko w kontenerach, od zera | DEV | http://localhost:4200 |
| [LOCAL](LOCAL.md) | praca nad kodem w IDE, Node z kontenera | backend LOCAL lub DEV, obrazki DEV | http://localhost:4200 |

PROD, TEST i jeden z wariantów DEV/LOCAL mogą działać równocześnie.
Wszystkie zajmowane porty: [docs/00-przeglad.md](docs/00-przeglad.md#6-porty-na-komputerze).

Klient API (`src/app/api/`) generuje się sam przed `start`, `test` i `build`; ręcznie: `npm run generate:api`.

Obrazki postaci serwuje osobny projekt `hiccup-images`. Jest opcjonalny: bez niego aplikacja działa normalnie,
tylko nie pokazuje obrazków.
