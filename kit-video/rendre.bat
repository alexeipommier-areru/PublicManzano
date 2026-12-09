@echo off
rem Double-clic : propose la liste des episodes et demande lequel rendre.
rem Ou : rendre.bat ep09-mon-episode [--fps 30]   -^> sorties\ep09-mon-episode\
(
cd /d "%~dp0"
chcp 65001 >nul
node maj.cjs --silence
node moteur\lancer.mjs rendre %*
pause
)
