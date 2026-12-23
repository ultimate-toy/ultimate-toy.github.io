@echo off
title Ultimate Toy
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  echo Lancement d'Ultimate Toy avec Node.js (PC + telephone sur le meme Wi-Fi)...
  start "" http://localhost:8080
  node server.js
) else if exist "C:\Program Files\nodejs\node.exe" (
  echo Lancement d'Ultimate Toy avec Node.js (PC + telephone sur le meme Wi-Fi)...
  start "" http://localhost:8080
  "C:\Program Files\nodejs\node.exe" server.js
) else (
  echo Node.js n'est pas installe : lancement du serveur de secours (PC seulement).
  start "" http://localhost:8080
  powershell -NoProfile -ExecutionPolicy Bypass -File serve.ps1 -Port 8080
)
pause
