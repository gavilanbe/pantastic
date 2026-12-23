#!/bin/zsh
# Reutiliza el servidor local de Pantastic sin cerrar otros programas.
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
BASE="http://127.0.0.1:5183"
URL="$BASE/${1:-}"
is_pantastic_running() {
  curl -fsS --max-time 2 "$BASE/" 2>/dev/null | grep -q '<title>Pantastic!</title>'
}
if is_pantastic_running; then
  open "$URL"
  exit $?
fi
node tools/serve.mjs 5183 &
server=$!
for attempt in {1..40}; do
  kill -0 "$server" 2>/dev/null || break
  if is_pantastic_running; then
    open "$URL"
    wait "$server"
    exit $?
  fi
  sleep .15
done
echo "No se pudo abrir Pantastic. Comprueba que tienes Node.js y que el puerto 5183 está libre."
exit 1
