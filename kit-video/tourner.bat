@echo off
rem Usage : tourner.bat ^<plan^> [nombre d images]   plans decrits dans jeu\plans.json
cd /d "%~dp0"
node jeu\tourner.mjs %1 %2 || (pause & exit /b 1)
node moteur\indexer-plans.mjs
