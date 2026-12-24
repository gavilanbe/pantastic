#!/bin/bash
# Pasa las pruebas sobre una copia, para poder seguir tocando el juego mientras tanto.
#   tools/aparte.sh [rondas separadas por comas] → /tmp/pantastic-aparte/resultado.txt
set -eu
O="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")/.." && pwd)"
D=/tmp/pantastic-aparte
# Sin el juego en el origen no se copia nada.
[ -n "$O" ] && [ "$O" != / ] && [ -f "$O/src/main.js" ] && [ -f "$O/tools/workshop.mjs" ] || { echo "aparte: origen raro «$O»" >&2; exit 2; }
mkdir -p "$D"
rm -f "$D/resultado.txt"
rsync -a --delete --exclude shots --exclude .git --exclude node_modules --exclude dist --exclude resultado.txt "$O/" "$D/"
ln -sfn "$O/node_modules" "$D/node_modules"
cd "$D"
IFS=, read -r -a R <<< "${1:-}"
fin=0; node tools/workshop.mjs ${R[@]+"${R[@]}"} > resultado.txt 2>&1 || fin=$?
echo "fin $fin" >> resultado.txt
grep -v '^✓' resultado.txt | cut -c1-330
