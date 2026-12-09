#!/usr/bin/env bash
# Installe le logiciel sur Mac, sans Docker. Double-clique sur ce fichier dans le Finder (la première fois : clic droit > Ouvrir).
bash "$(dirname "$0")/../code/installation/installer.sh"
echo
read -r -p " Appuie sur Entrée pour fermer cette fenêtre." _
