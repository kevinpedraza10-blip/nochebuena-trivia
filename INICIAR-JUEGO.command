#!/bin/bash
cd "$(dirname "$0")"
echo "===================================================="
echo "  Nochebuena Trivia Familiar - Iniciando servidor..."
echo "===================================================="
if [ ! -d "node_modules" ]; then
  echo "Instalando dependencias por primera vez..."
  npm install
fi
(sleep 2 && open "http://localhost:3000/tv") &
node server.js
