@echo off
rem Une seule fois : installe Playwright, son navigateur Chromium et ffmpeg dans ce dossier.
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js est introuvable : installez-le depuis https://nodejs.org puis relancez. & pause & exit /b 1)
call npm install || (pause & exit /b 1)
call npx playwright install chromium || (pause & exit /b 1)
echo.
echo Installation terminee.
pause
