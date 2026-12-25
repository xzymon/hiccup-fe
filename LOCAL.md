# LOCAL: praca nad kodem w IDE, Node z kontenera

Kod leży na Twoim dysku i jest zamontowany w kontenerze, w którym działa `ng serve` na Node 26. Na komputerze
nie potrzebujesz Node 26 ani Javy, a zainstalowana wersja Node zostaje bez zmian. `node_modules` i klient API
(`src/app/api`) powstają na dysku, więc IDE widzi wszystkie typy.

Inne warianty: [PROD](PROD.md), [TEST](TEST.md), [DEV](DEV.md).

## Wymagania

- Linux i Docker z Docker Compose (kontener używa sieci hosta).
- Wolny port 4200 (zatrzymaj wariant [DEV](DEV.md), używa tego samego).

## Raz na komputer

W katalogu `hiccup-fe` zapisz w `.env` swojego użytkownika. Dzięki temu pliki utworzone w kontenerze należą do Ciebie.

```bash
printf 'HICCUP_UID=%s\nHICCUP_GID=%s\n' "$(id -u)" "$(id -g)" >> .env
```

## Przed startem: backend i obrazki

| Co | Jak uruchomić | Skąd bierze je frontend LOCAL |
|----|---------------|-------------------------------|
| backend | `hiccup-be/LOCAL.md` albo `hiccup-be/DEV.md` (jeden z nich) | `localhost:8080` |
| obrazki (opcjonalne) | kontener wg `hiccup-images/DEV.md` | `localhost:8088` |

Połączenie działa samo, niczego nie podłączasz. Sprawdzenie:

```bash
curl http://localhost:8080/api/topics
curl -I http://localhost:8088/images/
```

## Start

W katalogu `hiccup-fe`:

```bash
docker compose -f compose.local.yaml up --build
```

Zawsze to samo polecenie. Za pierwszym razem i po zmianie `package-lock.json` samo wykonuje `npm ci`.

Aplikacja: http://localhost:4200

## IntelliJ IDEA

Ustaw raz, **po pierwszym starcie** (wcześniej nie ma `node_modules`), w *Settings → Languages & Frameworks*:

| Ustawienie | Wartość |
|------------|---------|
| *Node.js → Node interpreter* | Node zainstalowany na komputerze; 20 wystarcza do analizy kodu |
| *TypeScript → TypeScript* | pakiet z projektu: `hiccup-fe/node_modules/typescript` |
| *TypeScript → TypeScript language service* | włączone |

Potrzebna jest też włączona wtyczka *Angular* (*Settings → Plugins*).

Jeśli podkreślenia zostają: prawym na katalog projektu → *Reload from Disk*, a potem *File → Invalidate Caches*.

**Nie uruchamiaj z IDE skryptów `npm`** (zielone strzałki w `package.json` i testach): użyłyby Node z komputera,
a Angular 22 wymaga co najmniej 22.22.3, 24.15 lub 26. Używaj poleceń z tego dokumentu, np. w terminalu IDE.

## Po zmianie w kodzie

- **`src/`, `public/`:** nic nie rób, strona odświeży się sama.
- **`package-lock.json`, `angular.json`:** `Ctrl+C` i start od nowa.
- **Kontrakt API w backendzie:** gdy backend i frontend działają:

  ```bash
  docker compose -f compose.local.yaml exec frontend sh -c 'npm run api:sync && npm run generate:api'
  ```

- **Nowa zależność:** `docker compose -f compose.local.yaml exec frontend npm install <pakiet>`

## Stop

**1.** `Ctrl+C` zatrzymuje kontener.

**2.** Usuń go:

```bash
docker compose -f compose.local.yaml down
```

`node_modules` i `src/app/api` zostają na dysku, więc IDE dalej działa. Postępy trzyma backend i znikają po jego
zatrzymaniu.

## Testy i build

Gdy kontener działa, w drugim terminalu:

```bash
docker compose -f compose.local.yaml exec frontend npx ng test --watch=false
docker compose -f compose.local.yaml exec frontend npm run build   # wynik w dist/hiccup-frontend/browser
```

## Typowe problemy

- **`required variable HICCUP_UID is missing`:** wykonaj krok „Raz na komputer”.
- **Strona działa, ale nie ma danych:** backend nie odpowiada na porcie 8080.
- **Zajęty port 4200:** działa jeszcze DEV: `docker compose -f compose.dev.yaml down`.
- **Zepsute `node_modules`:** zatrzymaj kontener, `rm -rf node_modules` i start od nowa.

## Bez kontenera

Jeśli masz Node 26 (albo 24.15+) i Javę 11+, możesz pominąć Dockera: `npm ci`, a potem `npm start`.
