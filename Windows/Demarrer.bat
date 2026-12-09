@echo off
rem Lance le logiciel de montage (sans Docker) et ouvre http://localhost:3000.
rem Laisse cette fenetre ouverte pendant que tu travailles ; ferme-la pour arreter le logiciel.
chcp 65001 >nul
cd /d "%~dp0..\code"
title Logiciel de montage
if exist "installation\node\node.exe" set "PATH=%CD%\installation\node;%PATH%"

if not exist "build\moteur\index.html" goto installer
if not exist "node_modules" goto installer
where node >nul 2>&1 || goto installer
goto lancer

:installer
echo  Le logiciel n'est pas encore installe : lancement de l'installation.
powershell -NoProfile -ExecutionPolicy Bypass -File "installation\installer.ps1" || (pause & exit /b 1)
if exist "installation\node\node.exe" set "PATH=%CD%\installation\node;%PATH%"

:lancer
set OUVRIR_NAVIGATEUR=1
node --env-file-if-exists=..\.env serveur\index.ts
pause
