@echo off
title Nochebuena Trivia Familiar
echo ====================================================
echo   Nochebuena Trivia Familiar - Iniciando servidor...
echo ====================================================
if not exist node_modules (
  echo Instalando dependencias por primera vez...
  call npm install
)
echo.
echo Abriendo pantalla de TV en tu navegador...
start "" http://localhost:3000/tv
node server.js
pause
