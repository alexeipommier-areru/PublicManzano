@echo off
rem Une seule fois : installe Playwright, son navigateur Chromium et ffmpeg dans ce dossier.
(
cd /d "%~dp0"
chcp 65001 >nul
where node >nul 2>nul || (echo Node.js est introuvable : installez-le depuis https://nodejs.org puis relancez. & pause & exit /b 1)
echo [1/3] Bibliotheques...
call npm install --no-audit --no-fund || (pause & exit /b 1)
echo [2/3] ffmpeg, pour fabriquer les .mp4...
node node_modules\ffmpeg-static\install.js || (echo Le telechargement de ffmpeg a echoue : relancez installer.bat. & pause & exit /b 1)
echo [3/3] Navigateur Chromium. Apres 100 %%, il se decompresse : cela peut prendre 1 a 3 minutes sans rien afficher.
call npx playwright install chromium || (pause & exit /b 1)
echo.
echo Installation terminee.
pause
)
