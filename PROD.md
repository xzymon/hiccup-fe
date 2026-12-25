# PROD: używanie aplikacji

Jeden kontener z `compose.prod.yaml` (projekt `hiccup-fe-prod`): nginx z gotowym buildem. Przekazuje też `/api/`
do backendu i `/images/` do obrazków, więc **cała aplikacja jest pod http://localhost:8086**.
Frontend nie ma własnych danych: postępy są w bazie backendu.

Inne warianty: [TEST](TEST.md), [DEV](DEV.md), [LOCAL](LOCAL.md).

## Co chcę zrobić?

| Sytuacja | Rozdział |
|----------|----------|
| `docker ps -a --filter name=hiccup-fe-prod` pokazuje pustą listę | [A. Od zera](#a-od-zera-tylko-raz) |
| PROD istnieje, ale jest zatrzymany | [B. Uruchomienie](#b-uruchomienie-zatrzymanego-prod) |
| PROD istnieje, wgrywam nową wersję | [C. Dokrętka](#c-dokrętka-nowa-wersja) |

Polecenia wykonuj w katalogu `hiccup-fe`, w jednym terminalu. Zacznij od skrótu:

```bash
prod() { docker compose -f compose.prod.yaml "$@"; }
```

## A. Od zera (tylko raz)

**1. Wspólna sieć** backendu, frontendu i obrazków. Błąd `already exists` oznacza, że sieć już jest: idź dalej.

```bash
docker network create hiccup-prod
```

**2. Backend i obrazki:** rozdział A w `hiccup-be/PROD.md` i `hiccup-images/PROD.md`.

**3. Obraz i start**

```bash
docker build -t hiccup-frontend .
prod up -d --wait
```

**4. Sprawdzenie**

```bash
curl http://localhost:8086/api/topics   # lista tematów = połączenie z backendem działa
```

Potem otwórz http://localhost:8086.

## B. Uruchomienie zatrzymanego PROD

```bash
prod up -d --wait
prod ps              # "healthy"
```

Potrzebny jest też działający backend PROD (`hiccup-be/PROD.md`, rozdział B); obrazki są opcjonalne.

Zatrzymanie: `prod stop`. Logi: `prod logs -f`.
Kontenery wstają same po restarcie komputera, dopóki nie zatrzymasz ich przez `prod stop`.

## C. Dokrętka (nowa wersja)

Najpierw sprawdź nową wersję w [TEST](TEST.md#c-dokrętka-nowa-wersja). Jeśli zmienił się też backend,
**najpierw dokręć backend**.

**1. Zachowanie obecnego obrazu.** Raz na dokrętkę, przed następnym krokiem; powtórzone później nadpisze starą
wersję nową.

```bash
docker tag hiccup-frontend:latest hiccup-frontend:poprzednia
```

**2. Nowy obraz.** Wykonaj **jedno** z dwóch poleceń. Działająca wersja jeszcze się nie zmienia.

```bash
docker tag hiccup-frontend:test hiccup-frontend:latest   # zalecane: dokładnie ten obraz, który sprawdziłeś w TEST
docker build -t hiccup-frontend .              # bez TEST: obraz z obecnych plików projektu
```

Przy budowaniu bez TEST najpierw skopiuj aktualny kontrakt API: `cp ../hiccup-be/api/hiccup-api.yaml api/`.

**3. Podmiana** (ok. sekundy przerwy)

```bash
prod up -d --wait
```

**4. Sprawdzenie**

```bash
prod ps                                 # "healthy"
curl http://localhost:8086/api/topics
```

Otwartą stronę odśwież w przeglądarce.

### Powrót do poprzedniej wersji

```bash
docker tag hiccup-frontend:poprzednia hiccup-frontend:latest
prod up -d --wait
```

## Na co uważać

- **Obraz powstaje z plików na dysku**, także niezatwierdzonych w gicie. Przed budowaniem sprawdź `git status`.
- **Strona działa, ale `/api/` zwraca 502:** backend PROD nie działa.
- **Port 8086** jest dostępny tylko z tego komputera, bo aplikacja nie ma jeszcze logowania.
  Inny port: `HICCUP_FE_PORT` w pliku `.env`.
- **`network hiccup-prod ... could not be found`:** `docker network create hiccup-prod`.
