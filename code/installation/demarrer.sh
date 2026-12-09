#!/usr/bin/env bash
# Lance le logiciel de montage (sans Docker) sous Linux ou sur Mac, et ouvre http://localhost:3000.
# Lancé par Linux/demarrer.sh ou Mac/Demarrer.command. Installe d'abord le logiciel si besoin.
# Laisse la fenêtre ouverte pendant que tu travailles ; ferme-la (ou Ctrl + C) pour arrêter.
set -u
cd "$(dirname "$0")/.."
[ -x installation/node/bin/node ] && export PATH="$(pwd)/installation/node/bin:$PATH"

if [ ! -f build/moteur/index.html ] || [ ! -d node_modules ] || ! command -v node >/dev/null 2>&1; then
  echo " Le logiciel n'est pas encore installé : lancement de l'installation."
  bash installation/installer.sh || exit 1
  [ -x installation/node/bin/node ] && export PATH="$(pwd)/installation/node/bin:$PATH"
fi

export OUVRIR_NAVIGATEUR=1
exec node --env-file-if-exists=../.env serveur/index.ts
