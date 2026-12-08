@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js est introuvable. Installe-le depuis https://nodejs.org ^(version LTS^) puis relance. & pause & exit /b)
node maj.js --silence
for /f %%D in ('node date_lancement.js') do set LANCEMENT=%%D
if not exist resultats\prediction-etape1.json node prediction.js --etape 1
echo Entrainement COURT de l etape 1 : Duc reseau puis Duc formule, 60 generations chacun (quelques minutes)...
node entrainer.js --etape 1 --cerveau reseau --generations 60 --lancement %LANCEMENT%_court
node entrainer.js --etape 1 --cerveau formule --generations 60 --lancement %LANCEMENT%_court
start "" "resultats\LISEZ-MOI-RESULTATS.md"
start "" "visionneuse.html"
pause
