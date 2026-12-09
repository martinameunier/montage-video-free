@echo off
chcp 65001 >nul
setlocal
rem Version Docker (facultative). On travaille depuis le dossier du logiciel, parent de « docker ».
cd /d "%~dp0.."
title Logiciel de montage

echo.
echo  === Logiciel de montage ===
echo.

rem 1. Dossier de travail (modifiable dans le fichier .env)
if not exist ".env" (
  echo MONTAGE_DOSSIER=%USERPROFILE%\Documents\Montage> ".env"
  echo  Dossier de travail cree : %USERPROFILE%\Documents\Montage
)
for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
  if /i "%%A"=="MONTAGE_DOSSIER" if not exist "%%B" mkdir "%%B"
)

rem 2. Docker Desktop doit tourner
docker info >nul 2>&1
if errorlevel 1 (
  echo  Lancement de Docker Desktop...
  if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
  set /a essais=0
  :attente_docker
  timeout /t 3 /nobreak >nul
  docker info >nul 2>&1
  if not errorlevel 1 goto docker_pret
  set /a essais+=1
  if %essais% lss 60 goto attente_docker
  echo  Docker Desktop ne repond pas. Lance-le a la main puis relance ce fichier.
  pause
  exit /b 1
)
:docker_pret

rem 3. Carte NVIDIA : on l'ajoute si elle est presente
set FICHIERS=--project-directory . -f docker\docker-compose.yml
where nvidia-smi >nul 2>&1
if not errorlevel 1 set FICHIERS=--project-directory . -f docker\docker-compose.yml -f docker\docker-compose.gpu.yml

echo  Construction et demarrage (la premiere fois peut prendre plusieurs minutes)...
docker compose %FICHIERS% up -d --build
if errorlevel 1 (
  if not "%FICHIERS%"=="--project-directory . -f docker\docker-compose.yml" (
    echo  Echec avec la carte graphique, nouvel essai sans elle...
    docker compose --project-directory . -f docker\docker-compose.yml up -d --build
  )
)
if errorlevel 1 (
  echo  Le demarrage a echoue. Copie le message ci-dessus et envoie-le a Claude.
  pause
  exit /b 1
)

rem 4. Attente que le logiciel reponde, puis ouverture du navigateur
set /a essais=0
:attente_appli
timeout /t 2 /nobreak >nul
curl -s -o nul http://localhost:3000/api/etat
if not errorlevel 1 goto pret
set /a essais+=1
if %essais% lss 60 goto attente_appli
echo  Le logiciel ne repond pas. Voir les messages avec : docker compose -f docker\docker-compose.yml logs
pause
exit /b 1

:pret
echo  Pret : http://localhost:3000
start "" http://localhost:3000
timeout /t 5 >nul
