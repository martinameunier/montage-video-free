@echo off
chcp 65001 >nul
cd /d "%~dp0.."
echo  Arret du logiciel de montage...
docker compose --project-directory . -f docker\docker-compose.yml down
echo  Arrete. Tes fichiers restent dans ton dossier de travail.
timeout /t 4 >nul
