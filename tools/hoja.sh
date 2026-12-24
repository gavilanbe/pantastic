#!/bin/bash
# Une capturas en una hoja: hoja.sh salida.png columnas ancho a.png b.png ...
out=$1; c=$2; w=$3; shift 3; n=$#; in=(); f=""; i=0; r=0
for p in "$@"; do in+=(-i "$p"); done
while [ $i -lt $n ]; do l=""; k=0; while [ $k -lt $c ] && [ $i -lt $n ]; do l+="[$i]"; i=$((i+1)); k=$((k+1)); done; if [ $k -gt 1 ]; then f+="${l}hstack=$k[r$r];"; else f+="${l}copy[r$r];"; fi; r=$((r+1)); done
l=""; for ((j=0;j<r;j++)); do l+="[r$j]"; done
if [ $r -gt 1 ]; then f+="${l}vstack=$r,scale=$w:-2"; else f+="[r0]scale=$w:-2"; fi
ffmpeg -loglevel error -y "${in[@]}" -filter_complex "$f" "$out"
