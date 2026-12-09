@echo off
rem Recupere la derniere version (avec Git), reinstalle ce qui a change, puis relance le logiciel.
rem Ton dossier de travail et ton fichier .env ne sont jamais touches.
chcp 65001 >nul
cd /d "%~dp0.."
echo  Mise a jour du logiciel de montage...
where git >nul 2>&1
if errorlevel 1 (
  echo  Git n'est pas installe : telecharge la nouvelle version depuis GitHub, en gardant ton fichier .env.
) else (
  git pull
)
powershell -NoProfile -ExecutionPolicy Bypass -File "code\installation\installer.ps1" || (pause & exit /b 1)
call "%~dp0Demarrer.bat"
