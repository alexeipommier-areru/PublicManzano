@echo off
rem Usage : apercu.bat ep09-mon-episode   (sans nom : liste des episodes)
(
cd /d "%~dp0"
chcp 65001 >nul
if "%~1"=="" (echo Episodes disponibles : & dir /b episodes & echo. & echo Usage : apercu.bat ^<episode^> & pause & exit /b 1)
node maj.cjs --silence
node moteur\preparer.mjs %~1 || (pause & exit /b 1)
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8765/episodes/%~1/index.html"
node moteur\serveur.mjs %~1
)
