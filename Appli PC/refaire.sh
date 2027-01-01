#!/bin/bash
# reprend la dernière version enregistrée du jeu et refait l'installateur (sortie/Ultimate-Toy-Installation.exe)
cd "$(dirname "$0")" && rm -rf jeu sortie && mkdir jeu && (cd .. && git -c core.autocrlf=false archive HEAD index.html manifest.json js css assets) | tar -x -C jeu && find jeu/assets -type d \( -name sources -o -name skins \) -prune -exec rm -rf {} + && find jeu/assets -name '*.md' -delete && node liste.js && npx electron-builder --win --publish never
