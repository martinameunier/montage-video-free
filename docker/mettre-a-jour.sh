#!/usr/bin/env bash
# Récupère la dernière version puis relance le logiciel (équivalent de Mettre-a-jour.bat).
cd "$(dirname "$0")/.."
echo " Mise à jour du logiciel de montage..."
if command -v git >/dev/null 2>&1 && [ -d .git ]; then
  git pull
else
  echo " Git n'est pas disponible ici : télécharge la nouvelle version du dossier depuis GitHub, puis relance ce script."
fi
docker compose --project-directory . -f docker/docker-compose.yml build --pull
exec bash docker/demarrer.sh
