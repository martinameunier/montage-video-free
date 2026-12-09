@echo off
rem Installe le logiciel de montage sous Windows, sans Docker (voir docs\INSTALLATION.md).
chcp 65001 >nul
title Installation du logiciel de montage
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0..\code\installation\installer.ps1"
pause
