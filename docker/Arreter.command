#!/usr/bin/env bash
# Arrête le logiciel de montage sur Mac : double-clique sur ce fichier dans le Finder.
# (La première fois, macOS peut demander une confirmation : clic droit > Ouvrir.)
cd "$(dirname "$0")"
bash ./arreter.sh
echo
read -r -p " Appuie sur Entrée pour fermer cette fenêtre." _
