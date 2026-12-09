#!/usr/bin/env bash
# Lance le logiciel sur Mac ; ferme la fenêtre pour l'arrêter. Double-clique sur ce fichier dans le Finder (la première fois : clic droit > Ouvrir).
bash "$(dirname "$0")/../code/installation/demarrer.sh"
echo
read -r -p " Appuie sur Entrée pour fermer cette fenêtre." _
