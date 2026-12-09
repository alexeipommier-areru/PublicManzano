@echo off
rem Récupère les dernières nouveautés du kit sur GitHub (ne touche ni à plans\, ni à sorties\, ni à vos épisodes).
(
cd /d "%~dp0"
chcp 65001 >nul
where node >nul 2>nul || (echo Node.js est introuvable. Installe-le depuis https://nodejs.org puis relance. & pause & exit /b 1)
node maj.cjs
pause
)
