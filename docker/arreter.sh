#!/usr/bin/env bash
# Arrête le logiciel de montage (équivalent de Arreter.bat). Tes fichiers ne bougent pas.
cd "$(dirname "$0")/.."
echo " Arrêt du logiciel de montage..."
docker compose --project-directory . -f docker/docker-compose.yml down
echo " Arrêté. Tes fichiers restent dans ton dossier de travail."
