#!/usr/bin/env bash
# Met à jour puis relance le logiciel de montage sur Mac : double-clique sur ce fichier dans le Finder.
# (La première fois, macOS peut demander une confirmation : clic droit > Ouvrir.)
cd "$(dirname "$0")"
bash ./mettre-a-jour.sh
echo
read -r -p " Appuie sur Entrée pour fermer cette fenêtre." _
