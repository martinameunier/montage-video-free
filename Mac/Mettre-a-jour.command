#!/usr/bin/env bash
# Met à jour puis relance le logiciel sur Mac. Double-clique sur ce fichier dans le Finder (la première fois : clic droit > Ouvrir).
bash "$(dirname "$0")/../code/installation/mettre-a-jour.sh"
echo
read -r -p " Appuie sur Entrée pour fermer cette fenêtre." _
