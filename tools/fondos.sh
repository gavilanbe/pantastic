#!/bin/sh
# Pasa a webp las cuatro fotos de la carga.
# Ya no se usa: las fotos de ahora llevan las letras aparte y las hace arranque-fotos.mjs. Esto las pisaría.
echo 'Las fotos de la carga se hacen con: node tools/arranque-fotos.mjs' >&2; exit 1
cd "$(dirname "$0")/.." || exit 1
for n in horno-h horno-v vela-h vela-v; do magick "shots/fondos/$n.png" -quality 58 -define webp:method=6 "src/arranque/$n.webp" || exit 1; done
ls -la src/arranque
