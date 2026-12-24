#!/bin/sh
# Envejece las fotos y las pasa a webp.
cd "$(dirname "$0")/.." || exit 1
mkdir -p src/fotos
for n in abuela-pan abuela-isart; do
  magick "shots/fotos/$n.png" -resize 520x520 -gamma 1.22 -modulate 103,74,99 -fill '#ffd9a0' -colorize 10 +level 9%,100% \( -size 520x520 radial-gradient:white-'#d2ab86' \) -compose multiply -composite -quality 78 -define webp:method=6 "src/fotos/$n.webp" || exit 1
done
for n in primer-pan primer-isart; do
  magick "shots/fotos/$n.png" -resize 708x600 -gamma 1.10 -modulate 102,72,99 -fill '#ffcf90' -colorize 9 +level 5%,100% \( -size 708x600 radial-gradient:white-'#cf9f74' \) -compose multiply -composite -quality 80 -define webp:method=6 "src/fotos/$n.webp" || exit 1
done
ls -la src/fotos
