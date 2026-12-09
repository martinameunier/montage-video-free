#!/usr/bin/env bash
# Récupère la dernière version (avec Git), réinstalle ce qui a changé, puis relance le logiciel.
# Lancé par Linux/mettre-a-jour.sh ou Mac/Mettre-a-jour.command.
# Ton dossier de travail et ton fichier .env ne sont jamais touchés.
cd "$(dirname "$0")/../.."
echo " Mise à jour du logiciel de montage..."
if command -v git >/dev/null 2>&1 && [ -d .git ]; then
  git pull
else
  echo " Git n'est pas disponible ici : télécharge la nouvelle version depuis GitHub (en gardant ton fichier .env)."
fi
bash code/installation/installer.sh && exec bash code/installation/demarrer.sh
