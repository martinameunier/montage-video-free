@echo off
chcp 65001 >nul
cd /d "%~dp0.."
echo  Mise a jour du logiciel de montage...
where git >nul 2>&1
if errorlevel 1 (
  echo  Git n'est pas installe : telecharge la nouvelle version du dossier depuis GitHub, puis relance ce fichier.
) else (
  git pull
)
docker compose --project-directory . -f docker\docker-compose.yml build --pull
call "%~dp0Demarrer.bat"
