@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js est introuvable. Installe-le depuis https://nodejs.org ^(version LTS^) puis relance. & pause & exit /b)
node maj.js --silence
echo Prediction de l etape 1 : on essaie 400 regles simples sur les cites de test (environ 1 minute)...
node prediction.js --etape 1
echo.
echo Resultat : resultats\prediction-etape1.md
pause
