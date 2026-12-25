# DEV: praca nad kodem i testy od zera, w kontenerze

`ng serve` działa w kontenerze z `compose.dev.yaml`, a zmiany z hosta trafiają do niego na bieżąco.
Potrzebny jest tylko Docker (Node i Java są w obrazie).

Inne warianty: [PROD](PROD.md), [TEST](TEST.md), [LOCAL](LOCAL.md).

## Wymagania

- Docker z Docker Compose 2.32 lub nowszym (`docker compose version`).
- Wolny port 4200.

## Raz na komputer: wspólna sieć

```bash
docker network create hiccup-dev
```

Łączy backend, frontend i obrazki. Błąd `already exists` oznacza, że sieć już jest: idź dalej.

## Przed startem: backend i obrazki

| Co | Jak uruchomić | Skąd bierze je frontend DEV |
|----|---------------|-----------------------------|
| backend | `hiccup-be/DEV.md` | `hiccup-backend:8080` w sieci `hiccup-dev` |
| obrazki (opcjonalne) | `hiccup-images/DEV.md` | `hiccup-images:8088` w sieci `hiccup-dev` |

Połączenie działa samo, niczego nie podłączasz. Backend w wariancie LOCAL nie jest widoczny z kontenera; do niego
użyj [frontendu LOCAL](LOCAL.md).

## Start

W katalogu `hiccup-fe`:

```bash
docker compose -f compose.dev.yaml up --build --watch
```

Zawsze to samo polecenie, za pierwszym i za każdym kolejnym razem. Pierwsze budowanie trwa kilka minut.

Aplikacja: http://localhost:4200

## Po zmianie w kodzie

- **`src/`, `public/`:** nic nie rób, strona odświeży się sama.
- **`package-lock.json`:** nic nie rób, obraz przebuduje się sam.
- **Kontrakt API w backendzie:** skopiuj go; kontener sam wygeneruje klienta i wstanie ponownie.

  ```bash
  cp ../hiccup-be/api/hiccup-api.yaml api/
  ```

- **Inny plik konfiguracji** (np. `tsconfig.json`): `Ctrl+C` i start od nowa.

## Stop

**1.** `Ctrl+C` zatrzymuje kontenery.

**2.** Usuń je:

```bash
docker compose -f compose.dev.yaml down
```

Postępy trzyma backend DEV i znikają po jego zatrzymaniu.

## Testy

Gdy kontener działa, w drugim terminalu:

```bash
docker compose -f compose.dev.yaml exec frontend npx ng test --watch=false
```

## Typowe problemy

- **`network hiccup-dev ... could not be found`:** wykonaj krok „Raz na komputer”.
- **Strona działa, ale nie ma danych:** backend DEV nie działa (LOCAL nie wystarczy).
- **Zmiany nie są widoczne:** kontener uruchomiono bez `--watch`; `Ctrl+C` i start poleceniem jak wyżej.
- **Zajęty port 4200:** działa jeszcze LOCAL: `docker compose -f compose.local.yaml down`.
