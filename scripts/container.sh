#!/usr/bin/env bash
# Node/Angular w działającym kontenerze Dockera (źródła zostają na hoście).
#
#   scripts/container.sh setup          przygotowuje kontener (Java + npm ci)
#   scripts/container.sh start          ng serve + ciągła synchronizacja zmian z hosta
#   scripts/container.sh npm <arg...>   dowolne polecenie npm, np. `npm test`, `npm run build`
#
# Zmienna HICCUP_CONTAINER wybiera kontener (domyślnie hiccup_fe).
# Zmienna HICCUP_BACKEND to host backendu widziany z kontenera, na porcie 8080 (domyślnie: host Dockera).
# Backend z docker compose: kontener w jego sieci i HICCUP_BACKEND=app.
# Zmienna HICCUP_IMAGES to tak samo host serwera obrazków, na porcie 8088 (hiccup-images: HICCUP_IMAGES=images).
set -euo pipefail

container=${HICCUP_CONTAINER:-hiccup_fe}
work=/work/hiccup-fe
owner="$(id -u):$(id -g)"
cd "$(dirname "$0")/.."

in_container() { docker exec -u "$owner" -e HOME=/cache -e NG_CLI_ANALYTICS=false -w "$work" "$@"; }

# Pliki projektu: śledzone i nowe, bez ignorowanych (node_modules, dist, src/app/api).
files() { git ls-files -z --cached --others --exclude-standard | while IFS= read -r -d '' f; do [[ -f $f ]] && printf '%s\0' "$f"; done; }

fingerprint() { files | xargs -0 stat -c '%n %Y %s' | sha1sum; }

sync_in() {
  files | tar --null -T - -cf - | in_container -i "$container" tar -xf -
  # Usuwa z kontenera pliki src/ i public/ skasowane na hoście (poza generowanym klientem).
  files | in_container -i "$container" sh -c '
    list=$(mktemp); tr "\0" "\n" > "$list"
    find src public -type f -not -path "src/app/api/*" | grep -vxFf "$list" | tr "\n" "\0" | xargs -0r rm --
    rm -f "$list"'
}

# npm i api:sync mogą zmienić te pliki w kontenerze; przenosimy je z powrotem.
sync_out() {
  for f in package.json package-lock.json openapitools.json api/hiccup-api.yaml; do
    in_container "$container" cat "$f" | { tmp=$(mktemp); cat > "$tmp"; cmp -s "$tmp" "$f" || cat "$tmp" > "$f"; rm -f "$tmp"; }
  done
}

# forward <port> <host>: localhost:<port> w kontenerze → <host>:<port>; pusty host = host Dockera.
forward() {
  local port=$1 host=$2
  [[ -n $host ]] ||
    host=$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.Gateway}} {{end}}' "$container" | cut -d' ' -f1)
  # Przekierowanie do innego hosta, pozostałe z poprzedniego uruchomienia, blokowałoby port.
  docker exec "$container" sh -c '
    for p in /proc/[0-9]*; do
      cmd=$(tr "\0" " " 2>/dev/null < "$p/cmdline") || continue
      case $cmd in
        "node "*"tcp-forward.mjs $1 $2 ") ;;
        "node "*"tcp-forward.mjs $1 "*) kill "${p#/proc/}" ;;
      esac
    done
    sleep 0.2' sh "$port" "$host"
  in_container -d "$container" node scripts/tcp-forward.mjs "$port" "$host"
}

forward_services() {
  forward 8080 "${HICCUP_BACKEND:-}"
  forward 8088 "${HICCUP_IMAGES:-}"
  sleep 0.5
}

case "${1:-}" in
  setup)
    docker exec "$container" sh -c "mkdir -p $work /cache && chown $owner /work $work /cache
      command -v java >/dev/null || { mkdir -p /usr/share/man/man1; apt-get update -q &&
        apt-get install -y -q --no-install-recommends default-jre-headless; }"
    sync_in
    in_container "$container" npm ci
    ;;
  npm)
    shift
    sync_in
    forward_services
    status=0
    in_container "$container" npm "$@" || status=$?
    sync_out
    exit "$status"
    ;;
  start)
    sync_in
    forward_services
    ip=$(docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}' "$container" | cut -d' ' -f1)
    # Kontener nie publikuje portów, więc localhost:4200 na hoście przekazujemy do niego sami.
    forwarder=
    if command -v node >/dev/null; then
      node scripts/tcp-forward.mjs 4200 "$ip" &
      forwarder=$!
      sleep 0.5
    fi
    if [[ -n $forwarder ]] && kill -0 "$forwarder" 2>/dev/null; then
      echo "Aplikacja: http://localhost:4200 (Ctrl+C kończy)"
    else
      echo "Aplikacja: http://$ip:4200 (Ctrl+C kończy); localhost:4200 niedostępny (brak Node na hoście albo port zajęty)"
    fi
    (
      last=$(fingerprint)
      while sleep 1; do
        now=$(fingerprint)
        [[ $now == "$last" ]] || { sync_in && last=$now; }
      done
    ) &
    watcher=$!
    # Ctrl+C przerywa tylko `docker exec`, więc serwer w kontenerze zatrzymujemy po PID.
    trap 'kill $watcher $forwarder 2>/dev/null; in_container "$container" sh -c "kill \$(cat /cache/serve.pid)" 2>/dev/null || true' EXIT
    in_container "$container" npm run generate:api
    in_container "$container" sh -c 'echo $$ > /cache/serve.pid; exec node node_modules/@angular/cli/bin/ng.js serve --host 0.0.0.0'
    ;;
  *)
    sed -n '2,11p' "$0"
    exit 1
    ;;
esac
