@echo off
rem Une seule fois : installe Playwright et ffmpeg dans ce dossier. Le navigateur utilise est Edge, deja present sous Windows.
(
cd /d "%~dp0"
chcp 65001 >nul
where node >nul 2>nul || (echo Node.js est introuvable : installez-le depuis https://nodejs.org puis relancez. & pause & exit /b 1)
echo [1/2] Bibliotheques...
call npm install --no-audit --no-fund || (pause & exit /b 1)
echo [2/2] ffmpeg, pour fabriquer les .mp4...
node node_modules\ffmpeg-static\install.js || (echo Le telechargement de ffmpeg a echoue : relancez installer.bat. & pause & exit /b 1)
echo.
echo Installation terminee. Les videos sont calculees avec Microsoft Edge, deja installe.
pause
)
