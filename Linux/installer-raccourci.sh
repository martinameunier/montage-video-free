#!/usr/bin/env bash
# Ajoute « Logiciel de montage » au menu des applications d'Ubuntu (à lancer une seule fois, après ./Linux/installer.sh).
set -e
cd "$(dirname "$0")"
dossier="$(pwd)"
mkdir -p "$HOME/.local/share/applications"
cat > "$HOME/.local/share/applications/montage-video.desktop" <<FIN
[Desktop Entry]
Type=Application
Name=Logiciel de montage
Comment=Démarre le logiciel de montage vidéo et l'ouvre dans le navigateur
Exec=bash "$dossier/demarrer.sh"
Icon=video-x-generic
Terminal=true
Categories=AudioVideo;Video;
FIN
echo " Raccourci ajouté : cherche « Logiciel de montage » dans le menu des applications."
