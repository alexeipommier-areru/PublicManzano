@echo off
rem Double-clic : propose la liste des episodes et demande lequel regarder dans le navigateur.
rem Ou : apercu.bat ep09-mon-episode
(
cd /d "%~dp0"
chcp 65001 >nul
node maj.cjs --silence
node moteur\lancer.mjs apercu %*
pause
)
