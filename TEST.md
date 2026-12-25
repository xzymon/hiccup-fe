# TEST: próba „jak na produkcji”

Jeden kontener z `compose.test.yaml` (projekt `hiccup-fe-test`), **cała aplikacja TEST pod http://localhost:8096**.
Konfiguracja pochodzi z `compose.prod.yaml`, ale obraz (`hiccup-frontend:test`), port i sieć są osobne.
Łączy się tylko z backendem i obrazkami TEST.

Inne warianty: [PROD](PROD.md), [DEV](DEV.md), [LOCAL](LOCAL.md).

## Co chcę zrobić?

| Sytuacja | Rozdział |
|----------|----------|
| TEST nie istnieje albo chcę świeżą kopię PROD | [A. Utworzenie z PROD](#a-utworzenie-lub-odświeżenie-z-prod) |
| TEST istnieje, ale jest zatrzymany | [B. Uruchomienie](#b-uruchomienie-zatrzymanego-test) |
| TEST działa, wgrywam nową wersję | [C. Dokrętka](#c-dokrętka-nowa-wersja) |

Typowa próba przed zmianą PROD: **A**, potem **C**.

Polecenia wykonuj w katalogu `hiccup-fe`, w jednym terminalu. Zacznij od skrótu:

```bash
tst() { docker compose -f compose.test.yaml "$@"; }
```

## A. Utworzenie lub odświeżenie z PROD

**1. Wspólna sieć** backendu, frontendu i obrazków. Błąd `already exists` oznacza, że sieć już jest: idź dalej.

```bash
docker network create hiccup-test
```

**2. Backend i obrazki:** rozdział A w `hiccup-be/TEST.md` i `hiccup-images/TEST.md`.

**3. Ta sama wersja co na PROD i start.** Frontend nie ma danych, więc kopiujesz tylko obraz.

```bash
docker tag hiccup-frontend:latest hiccup-frontend:test
tst up -d --wait
```

**4. Sprawdzenie:** `curl http://localhost:8096/api/topics`, potem otwórz http://localhost:8096.

## B. Uruchomienie zatrzymanego TEST

```bash
tst up -d --wait
tst ps               # "healthy"
```

Potrzebny jest też działający backend TEST (`hiccup-be/TEST.md`, rozdział B); obrazki są opcjonalne.

Zatrzymanie: `tst stop`. Logi: `tst logs -f`. Po restarcie komputera TEST sam nie wstaje.

## C. Dokrętka (nowa wersja)

Jeśli zmienił się też backend, **najpierw dokręć backend TEST**.

**1. Kontrakt API.** Skopiuj aktualny; bez zmian w backendzie nic to nie zmieni.

```bash
cp ../hiccup-be/api/hiccup-api.yaml api/
git diff --stat api/
```

**2. Testy automatyczne:** wg [DEV.md](DEV.md#testy) albo [LOCAL.md](LOCAL.md#testy-i-build).

**3. Nowy obraz i podmiana**

```bash
docker build -t hiccup-frontend:test .
tst up -d --wait
```

**4. Sprawdzenie:** odśwież http://localhost:8096.

**5. Wgranie na PROD:** [PROD.md, rozdział C](PROD.md#c-dokrętka-nowa-wersja). Nie wykonuj wcześniej rozdziału A,
bo zastąpi sprawdzony obraz wersją z PROD.

## Usunięcie TEST

```bash
tst down
```

Nie dotyka PROD. Ponowne utworzenie: rozdział A.

## Na co uważać

- **PROD i TEST wyglądają tak samo.** Rozróżnia je port: 8086 to PROD, 8096 to TEST.
- **Strona działa, ale `/api/` zwraca 502:** backend TEST nie działa.
- **`network hiccup-test ... could not be found`:** `docker network create hiccup-test`.
