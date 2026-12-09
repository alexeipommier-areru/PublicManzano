@echo off
rem Usage : rendre.bat ep09-mon-episode   (le dossier episodes\ep09-mon-episode doit contenir scenario.js et donnees.js)
rem         -^> sorties\ep09-mon-episode\video_9x16.mp4 et poster_9x16.png
(
cd /d "%~dp0"
chcp 65001 >nul
if "%~1"=="" (echo Episodes disponibles : & dir /b episodes & echo. & echo Usage : rendre.bat ^<episode^> & pause & exit /b 1)
node maj.cjs --silence
node moteur\preparer.mjs %~1 || (pause & exit /b 1)
node moteur\rendu.mjs --film episodes/%~1 --format 9x16 --video-only %2 %3 %4 || (pause & exit /b 1)
node moteur\rendu.mjs --film episodes/%~1 --format 9x16 --poster
echo.
echo Termine : sorties\%~1
explorer "sorties\%~1"
)
