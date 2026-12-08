@echo off
cd /d "%~dp0"
where node >nul 2>nul && node maj.js --silence
start "" "visionneuse.html"
