#!/bin/zsh
# Pasa las pruebas sobre una copia, para poder seguir tocando el juego mientras tanto.
#   tools/aparte.sh [rondas separadas por comas] → /tmp/pantastic-aparte/resultado.txt
D=/tmp/pantastic-aparte; O=${0:a:h:h}
mkdir -p $D && rsync -a --delete --exclude shots --exclude .git --exclude node_modules --exclude dist --exclude resultado.txt $O/ $D/ && ln -sfn $O/node_modules $D/node_modules
cd $D && node tools/workshop.mjs ${=1//,/ } > resultado.txt 2>&1; echo "fin $?" >> resultado.txt
